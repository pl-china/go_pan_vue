import axiosLibrary from "axios";

export const gopanApi = axiosLibrary.create();

declare module "axios" {
  interface AxiosRequestConfig<D = any, P = any> {
    _retry?: boolean;
  }
}
