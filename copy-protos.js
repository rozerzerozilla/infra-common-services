// copy-protos.js
const fs = require("fs");
const path = require("path");

const srcDir = path.join(__dirname, "src");
const distDir = path.join(__dirname, "dist");

function copyProtos(src, dest) {
  if (!fs.existsSync(src)) return;

  fs.readdirSync(src, { withFileTypes: true }).forEach((entry) => {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyProtos(srcPath, destPath);
    } else if (entry.name.endsWith(".proto")) {
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.copyFileSync(srcPath, destPath);
      console.log(`✅ Copied: ${srcPath} → ${destPath}`);
    }
  });
}

copyProtos(srcDir, distDir);
