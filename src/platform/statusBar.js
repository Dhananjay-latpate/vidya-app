/** No-op in embedded WebView; native shell can hide OS chrome separately. */
export const StatusBar = {
  async hide() {},
  async show() {},
};