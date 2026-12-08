export function getDeviceId() {
  let id = localStorage.getItem("unipath_device_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("unipath_device_id", id);
  }
  return id;
}
