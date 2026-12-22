"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const dashboardFile = path.join(__dirname, "dashboard", "index.html");
const port = Number(process.env.PORT || 4173);

const server = http.createServer((request, response) => {
  if (request.url !== "/" && request.url !== "/index.html") {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  fs.readFile(dashboardFile, (error, content) => {
    if (error) {
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Could not load SCI dashboard");
      return;
    }
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end(content);
  });
});

server.listen(port, "0.0.0.0", () => {
  console.log(`SCI dashboard available on port ${port}`);
});
