import request from "@/utils/request";
import { stsmoquery_excel } from "@/utils/url";

/**
 * 业务统计
 * 上行内容统计api
 * add by lzh on 2022.1.19
 */
export function mogetLst(data) {
  return request({
    url: stsmoquery_excel,
    method:'get',
    params:data
  })
}

