// CogniPace is a static single-page app. The Worker serves the built files in dist/.
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
