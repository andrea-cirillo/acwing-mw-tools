/**
 * @file export.js
 * @brief Mesh exporters: binary STL and 3MF (zip, stored, no dependencies).
 *
 * Input mesh format (manifold-3d getMesh()):
 *   { vertProperties: Float32Array, triVerts: Uint32Array, numProp: number }
 */

/**
 * @brief Read vertex i as [x, y, z].
 */
function vertex(mesh, i) {
  const o = i * mesh.numProp;
  return [mesh.vertProperties[o], mesh.vertProperties[o + 1], mesh.vertProperties[o + 2]];
}

/**
 * @brief Unit normal of a triangle.
 */
function triNormal(a, b, c) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const len = Math.hypot(n[0], n[1], n[2]) || 1;
  return [n[0] / len, n[1] / len, n[2] / len];
}

/**
 * @brief Encode a mesh as binary STL.
 * @param {object} mesh Manifold mesh.
 * @param {string} header Up to 80 ASCII characters.
 * @return {ArrayBuffer} STL bytes.
 */
export function meshToStl(mesh, header) {
  const nTri = mesh.triVerts.length / 3;
  const buf = new ArrayBuffer(84 + 50 * nTri);
  const dv = new DataView(buf);
  const text = (header || '').slice(0, 80);
  for (let i = 0; i < text.length; i++) { dv.setUint8(i, text.charCodeAt(i) & 0x7f); }
  dv.setUint32(80, nTri, true);
  let o = 84;
  for (let t = 0; t < nTri; t++) {
    const a = vertex(mesh, mesh.triVerts[3 * t]);
    const b = vertex(mesh, mesh.triVerts[3 * t + 1]);
    const c = vertex(mesh, mesh.triVerts[3 * t + 2]);
    for (const v of [triNormal(a, b, c), a, b, c]) {
      dv.setFloat32(o, v[0], true); dv.setFloat32(o + 4, v[1], true); dv.setFloat32(o + 8, v[2], true);
      o += 12;
    }
    o += 2; /* attribute byte count = 0 */
  }
  return buf;
}

/**
 * @brief 3MF model XML (core spec, millimetres).
 */
function modelXml(mesh, title) {
  const nVert = mesh.vertProperties.length / mesh.numProp;
  const parts = [];
  parts.push('<?xml version="1.0" encoding="UTF-8"?>\n',
    '<model unit="millimeter" xml:lang="en-US" ',
    'xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n',
    `<metadata name="Title">${title}</metadata>\n`,
    '<metadata name="Designer">ACwing</metadata>\n',
    '<resources>\n<object id="1" type="model">\n<mesh>\n<vertices>\n');
  for (let i = 0; i < nVert; i++) {
    const v = vertex(mesh, i);
    parts.push(`<vertex x="${v[0].toFixed(4)}" y="${v[1].toFixed(4)}" z="${v[2].toFixed(4)}"/>\n`);
  }
  parts.push('</vertices>\n<triangles>\n');
  const tv = mesh.triVerts;
  for (let t = 0; t < tv.length; t += 3) {
    parts.push(`<triangle v1="${tv[t]}" v2="${tv[t + 1]}" v3="${tv[t + 2]}"/>\n`);
  }
  parts.push('</triangles>\n</mesh>\n</object>\n</resources>\n',
    '<build>\n<item objectid="1" transform="1 0 0 0 1 0 0 0 1 128 128 0"/>\n</build>\n</model>\n');
  return parts.join('');
}

const CONTENT_TYPES = '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
  + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
  + '<Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>'
  + '</Types>\n';

const RELS = '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
  + '<Relationship Target="/3D/3dmodel.model" Id="rel0" '
  + 'Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>'
  + '</Relationships>\n';

/* CRC-32 (IEEE) lookup table, built once. */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) { c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); }
    t[n] = c >>> 0;
  }
  return t;
})();

/**
 * @brief CRC-32 of a byte array.
 */
function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) { c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8); }
  return (c ^ 0xFFFFFFFF) >>> 0;
}

/**
 * @brief Build a zip archive with stored (uncompressed) entries.
 * @param {{name:string,data:Uint8Array}[]} files Entries.
 * @return {Blob} Zip archive.
 */
function zipStore(files) {
  const enc = new TextEncoder();
  const chunks = [];
  const central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const crc = crc32(f.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true);
    local.setUint32(14, crc, true); local.setUint32(18, f.data.length, true);
    local.setUint32(22, f.data.length, true); local.setUint16(26, name.length, true);
    chunks.push(local, name, f.data);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true);
    cen.setUint32(16, crc, true); cen.setUint32(20, f.data.length, true);
    cen.setUint32(24, f.data.length, true); cen.setUint16(28, name.length, true);
    cen.setUint32(42, offset, true);
    central.push(cen, name);
    offset += 30 + name.length + f.data.length;
  }
  const cenSize = central.reduce((s, c) => s + c.byteLength, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true); end.setUint32(12, cenSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...chunks, ...central, end], { type: 'model/3mf' });
}

/**
 * @brief Encode a mesh as a 3MF package.
 * @param {object} mesh Manifold mesh.
 * @param {string} title Model title (plain text).
 * @return {Blob} 3MF file.
 */
export function meshTo3mf(mesh, title) {
  const enc = new TextEncoder();
  const safe = String(title).replace(/[<>&"]/g, '');
  return zipStore([
    { name: '[Content_Types].xml', data: enc.encode(CONTENT_TYPES) },
    { name: '_rels/.rels', data: enc.encode(RELS) },
    { name: '3D/3dmodel.model', data: enc.encode(modelXml(mesh, safe)) }
  ]);
}
