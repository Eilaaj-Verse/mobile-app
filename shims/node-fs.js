const unsupported = (name) => {
  return (...args) => {
    const lastArg = args[args.length - 1];
    const error = new Error(`${name} is not available in React Native`);

    if (typeof lastArg === "function") {
      lastArg(error);
      return;
    }

    throw error;
  };
};

module.exports = {
  createWriteStream: unsupported("node:fs.createWriteStream"),
  createReadStream: unsupported("node:fs.createReadStream"),
  stat: unsupported("node:fs.stat"),
};
