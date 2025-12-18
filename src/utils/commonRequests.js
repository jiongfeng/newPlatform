/*
 * 通用的请求
 */



// 用于排序的比较函数
import {getCommonCustNoList, getCommonEntpNoLst} from "@/api/commonApi";
import {getRoles} from "@/api/role";

function compare(obj1, obj2) {
  let val1 = obj1.value;
  let val2 = obj2.value;
  if (val1 < val2) {
    return -1;
  } else if (val1 > val2) {
    return 1;
  } else {
    return 0;
  }
}

// 获取机构列表
async function getEntpNoLst(showStop) {
  let list = [];

  const res =await getCommonEntpNoLst()
  if (res.rspcode !== "00000") {
    return list;
  }
  const data = res.data;
  for (let i = 0; i < data.length; i++) {
      list.push({
        value: data[i].entpid,
        label: data[i].entpid + '-' + data[i].entpname
      });
  }
  //按Code排序
  list.sort(compare);
  return list;
}
// 获取短信账号列表
async function getCustNoList() {
  let list = [];

  const res =await getCommonCustNoList()
  if (res.rspcode !== "00000") {
    return list;
  }
  const data = res.data;
  for (let i = 0; i < data.length; i++) {
    list.push({
      value: data[i].custno,
      label: data[i].custno + '-' + data[i].custname
    });
  }
  //按Code排序
  list.sort(compare);
  return list;
}

// 获取用户角色列表（菜单权限组列表）
async function getCommonRoleList(showStop) {
  let list = [];
  // const res = await request({
  //   url: '/Menu/getMenuGpList',
  //   method: 'post',
  // });
  const res = await getRoles();
  if (res.rspcode !== "00000") {

    return list;
  }
  const data = res.list;
  for (let i = 0; i < data.length; i++) {
    if (showStop) {
      const isStop = (data[i].status == 1); // 0-启用 1-停用
      list.push({
        value: data[i].gpid,
        label: data[i].gpname + (isStop ? '（已停用）' : ''),
        disabled: isStop,
      });
    }
    else {
      list.push({
        value: data[i].gpid,
        label: data[i].gpname
      });
    }
  }
  //按Code排序
  list.sort(compare);
  return list;
}

export {
  getCustNoList,
  getEntpNoLst,
  getCommonRoleList,
}
