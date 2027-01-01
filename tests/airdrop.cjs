// Run from the repository root with node tests/airdrop.cjs after preparing .preview.
const requirePreview = require("node:module").createRequire(require("node:path").resolve(".preview/package.json"));
const fs = require("fs"),
    solc = requirePreview("solc"),
    ganache = requirePreview("ganache"),
    viem = requirePreview("viem"),
    ts = requirePreview("typescript"),
    assert = require("node:assert/strict");
const { createWalletClient, createPublicClient, custom, parseEther } = viem;
function source(file) {
    const code = ts.transpileModule(fs.readFileSync("app/defi/airdrop/distributor/" + file + ".ts", "utf8"), {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    }).outputText;
    const obj = {};
    Function("require", "exports", code)(requirePreview, obj);
    return obj;
}
const { prepare, parseRows, nativeValue } = source("multi"),
    { verifyHoldings, incoming, held, enumerate } = source("inventory");
const fixture = `pragma solidity ^0.8.24;
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
contract NFT is ERC721Enumerable {constructor() ERC721("Test","T"){_mint(msg.sender,0);_mint(msg.sender,42);}}
contract Items is ERC1155 {constructor() ERC1155(""){_mint(msg.sender,42,10,"");uint256[] memory ids=new uint256[](2);ids[0]=7;ids[1]=8;_mintBatch(msg.sender,ids,ids,"");}}
contract Coin is ERC20 {constructor() ERC20("Test","TT"){_mint(msg.sender,100 ether);}}`;
const input = {
    language: "Solidity",
    sources: {
        "test.sol": { content: fixture },
        "main.sol": { content: fs.readFileSync("contracts/BanmaoAirdrop/BanmaoMultiSender.sol", "utf8") },
    },
    settings: {
        evmVersion: "shanghai",
        viaIR: true,
        optimizer: { enabled: true, runs: 200 },
        outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
    },
};
const result = JSON.parse(
    solc.compile(JSON.stringify(input), {
        import: (path) => ({ contents: fs.readFileSync(".preview/node_modules/" + path, "utf8") }),
    }),
);
if (!result.contracts) throw Error(result.errors[0].formattedMessage);
const provider = ganache.provider({ chain: { chainId: 196 }, logging: { quiet: true } });
const transport = custom(provider),
    client = createPublicClient({ transport, cacheTime: 0 }),
    wallet = createWalletClient({ transport, chain: null });
(async () => {
    const [owner, a, b] = await wallet.getAddresses();
    async function receipt(hash) {
        const r = await client.waitForTransactionReceipt({ hash });
        assert.equal(r.status, "success");
        return r;
    }
    async function deploy(name, args = []) {
        const { abi, evm } = result.contracts[name === "BanmaoMultiSender" ? "main.sol" : "test.sol"][name];
        const r = await receipt(
            await wallet.deployContract({
                account: owner,
                abi,
                bytecode: "0x" + evm.bytecode.object,
                args,
                gas: 7000000n,
            }),
        );
        return { address: r.contractAddress, abi };
    }
    const sender = await deploy("BanmaoMultiSender", [owner, b]),
        nft = await deploy("NFT"),
        items = await deploy("Items"),
        coin = await deploy("Coin");
    const send = async (c, functionName, args, value = 0n) =>
        receipt(await wallet.writeContract({ ...c, account: owner, functionName, args, value, gas: 3000000n }));
    const read = (c, functionName, args) => client.readContract({ ...c, functionName, args });
    const fee = await read(sender, "quote", [owner, false, 2n]);
    assert.equal((await enumerate(client, owner, nft.address, 0n)).ids.length, 2);
    for (const [kind, asset, one, two] of [
        [1, coin, "0.001", "0.002"],
        [2, nft, "0", "42"],
        [3, items, "42,3", "42,5"],
        [0, coin, "1", "2"],
    ]) {
        const rows =
            kind === 0
                ? [
                      { address: a, amount: one },
                      { address: b, amount: two },
                  ]
                : parseRows(kind, a + "," + one + "\n" + b + "," + two);
        const batch = prepare(kind, asset.address, 18, rows, "", 200, owner, sender.address)[0];
        if (kind >= 2) {
            const ids = await incoming(client, owner, kind, await client.getBlockNumber());
            console.log(
                "inventory",
                kind,
                ids.map((x) => x.id),
            );
            assert.equal(ids.length, kind === 2 ? 2 : 3);
            await verifyHoldings(client, owner, asset.address, kind, rows, await client.getBlockNumber());
            if (kind === 3)
                await assert.rejects(
                    verifyHoldings(
                        client,
                        owner,
                        asset.address,
                        kind,
                        [...rows, { id: "42", amount: "3" }],
                        await client.getBlockNumber(),
                    ),
                );
            await send(asset, "setApprovalForAll", [sender.address, true]);
        }
        if (kind === 0) await send(coin, "approve", [sender.address, parseEther("3")]);
        const before = await client.getBalance({ address: a });
        const r = await send(sender, "sendBatch", [batch, fee, 0n, "0x"], nativeValue(batch, fee));
        assert.equal(viem.parseEventLogs({ abi: sender.abi, eventName: "Sent", logs: r.logs }).length, 1);
        if (kind === 1) assert.equal((await client.getBalance({ address: a })) - before, parseEther(one));
        if (kind === 0) assert.equal(await read(coin, "balanceOf", [a]), parseEther("1"));
        if (kind >= 2) {
            assert.equal(await held(client, a, asset.address, kind, kind === 2 ? 0n : 42n), kind === 2 ? 1n : 3n);
            assert.equal(await held(client, b, asset.address, kind, 42n), kind === 2 ? 1n : 5n);
        }
        console.log("PASS", kind, r.status);
    }
})()
    .catch((e) => {
        console.log(e.message.slice(0, 650));
        process.exitCode = 1;
    })
    .finally(() => provider.disconnect());
