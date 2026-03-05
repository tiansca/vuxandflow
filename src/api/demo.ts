// import { requestAjax } from "./http";

export interface DemoVO {
  _id: string;
  name: string;
  nickname: string;
  code: string;
  amount: number | null;
  commenceDate: string;
  describe: string;
}

export function getPubAdminDemoListPage(params?: any) {
  return Promise.resolve([{ name: "Demo" }]);
}

export function getPubAdminDemoDetail(params?: any) {
  return Promise.resolve({ name: "Demo" });
}

export function postPubAdminDemoSaveInfo(data?: any) {
  return Promise.resolve({ name: "Demo" });
}

export function postPubAdminDemoSaveBatch(data?: any) {
  return Promise.resolve({ name: "Demo" });
}

export function deletePubAdminDemoDelete(data?: any) {
  return Promise.resolve({ name: "Demo" });
}
