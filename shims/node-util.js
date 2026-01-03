module.exports = {
  promisify(fn) {
    return (...args) =>
      new Promise((resolve, reject) => {
        try {
          if (typeof fn !== "function") {
            reject(new Error("node:util.promisify target is not a function"));
            return;
          }
          fn(...args, (err, result) => {
            if (err) {
              reject(err);
              return;
            }
            resolve(result);
          });
        } catch (error) {
          reject(error);
        }
      });
  },
};
