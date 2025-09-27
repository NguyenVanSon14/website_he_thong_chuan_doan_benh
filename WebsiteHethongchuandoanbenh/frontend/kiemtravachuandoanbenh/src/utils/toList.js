export function toList(res) {
  const d = res?.data;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.items)) return d.items;
  if (Array.isArray(d?.data)) return d.data;
  if (Array.isArray(d?.diseases)) return d.diseases;
  if (Array.isArray(d?.symptoms)) return d.symptoms;
  // Nếu là object {id:..., name:...} thì bọc thành mảng 1 phần tử
  if (d && typeof d === "object") {
    return [d];
  }
  return [];
}
