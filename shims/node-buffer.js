let BufferImpl = global.Buffer;
let bufferModule;

try {
  bufferModule = require("@craftzdog/react-native-buffer");
  if (!BufferImpl) {
    BufferImpl = bufferModule.Buffer;
  }
} catch (error) {
  bufferModule = undefined;
  BufferImpl = BufferImpl ?? undefined;
}

const fallbackConstants = {
  MAX_LENGTH: 0x7fffffff,
  MAX_STRING_LENGTH: (1 << 28) - 16,
};

const constants =
  bufferModule?.constants || BufferImpl?.constants || fallbackConstants;

module.exports = {
  Buffer: BufferImpl,
  constants,
  kMaxLength: bufferModule?.kMaxLength ?? constants.MAX_LENGTH,
  kStringMaxLength: bufferModule?.kStringMaxLength ?? constants.MAX_STRING_LENGTH,
};
