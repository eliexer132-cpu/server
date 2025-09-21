const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const app = express();
const port = process.env.PORT || 3000; // Vercel usa la variable de entorno PORT

app.use('/api', createProxyMiddleware({
  target: '',
  changeOrigin: true,
  pathRewrite: {
    '^/api': ''
  },
  router: (req) => {
    const targetDns = req.query.dns;
    if (!targetDns) {
      return null;
    }
    return targetDns;
  },
  onProxyRes: (proxyRes, req, res) => {
    proxyRes.headers['Access-Control-Allow-Origin'] = '*';
  }
}));

app.listen(port, () => {
  console.log(`Proxy server listening at port ${port}`);
});
