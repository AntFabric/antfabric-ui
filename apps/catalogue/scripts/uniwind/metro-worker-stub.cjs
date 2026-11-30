// Stands in for metro-transform-worker: Uniwind's Metro transformer hands its generated module to this, and the
// spike keeps the code as it is instead of wrapping it in a Metro module.
module.exports = {
  transform: async (_config, _root, _file, data) => ({ output: [{ type: "js/module", data: { code: data.toString("utf8") } }] }),
};
