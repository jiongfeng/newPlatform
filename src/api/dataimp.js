import request from "@/utils/request";
import {
  dataimp_getlist,dataimp_getdetail
} from "@/utils/url";

export function dataimpGetlist(data) {
  return request({
    url: dataimp_getlist,
    method: 'post',
		params: data
  })
}
export function dataimpGetdetail(data) {
  return request({
    url: dataimp_getdetail,
    method: 'post',
		params: data
  })
}
