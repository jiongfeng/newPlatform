function paramsToFormData(obj) {
  const formData = new FormData();
  Object.keys(obj).forEach((key) => {
    if (obj[key] instanceof Array) {
      obj[key].forEach((item) => {
        formData.append(key, item);
      });
      return;
    }
    formData.append(key, obj[key]);
  });
  return formData;
}

// 按code排序
function compare(obj1,obj2) {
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

function GetRandomNum(Min,Max)
{
  let Range = Max - Min;
  let Rand = Math.random();
  return(Min + Math.round(Rand * Range));
}

/*对表单输入字段进行字节长度检查 add by zzw 20180921*/
function validateValue(rule, value, callback)
{
  let length = new Blob([""+value+""],{type:"text/plain"}).size;
  if (length < rule.min || length > rule.max){
    callback(new Error(rule.message));
  }
  callback();
}
/**
 * 格式化一段JSON字符串，支持解析非标准JSON
 * 不同于绝大多数格式化工具，本方法支持设置缩进方式以及左大括号是否换行
 * start 2016-08-24
 * param {Object} json 要格式化的json串
 * param {Object} indent 缩进方式，可以是若干个空格和tab，默认tab缩进，如 2个空格："  "、4个空格："    "、tab："   "
 * param {Object} leftBracesInSameLine 左大括号是否保持在同一行，默认 false
 */
function formatJSON (json, indent, leftBracesInSameLine) {
  function getIndentStr(level) {
    let str = '';
    for (let i = 0; i < level; i++) str += (indent || '  ');
    return str;
  }
  function format(obj, level) {
    level = level == undefined ? 0 : level;
    let result = '';
    if (typeof obj == 'object' && obj != null) // 如果是object或者array
    {
      let isArray = obj instanceof Array, idx = 0;
      result += (isArray ? '[' : '{') + '\n';
      for (let i in obj) {
        result += (idx++ > 0 ? ',\n' : ''); // 如果不是数组或对象的第一个内容，追加逗号
        let nextIsObj = (typeof obj[i] == 'object' && obj[i] != null), indentStr = getIndentStr(level + 1);
        result += (isArray && nextIsObj) ? '' : indentStr; // 如果当前是数组并且子项是对象，无需缩进
        result += isArray ? '' : ('"' + i + '": ' + (nextIsObj && !leftBracesInSameLine ? '\n' : ''));
        result += (!nextIsObj || (nextIsObj && leftBracesInSameLine && !isArray)) ? '' : indentStr;
        result += format(obj[i], level + 1); // 递归调用
      }
      result += '\n' + getIndentStr(level) + (isArray ? ']' : '}') + '';
    }
    else // 如果是 null、number、boolean、string
    {
      let quot = typeof obj == 'string' ? '"' : '';//是否是字符串
      result += (quot + obj + quot + '');
    }
    return result;
  }
  return format(eval('(' + json + ')')); // 使用eval的好处是可以解析非标准JSON
}

let verify_Mobile_RegularExpression = /(\b\+?1((((3[4-9])|(47)|(5[0-2])|(5[7-9])|(65)|(72)|(78)|(8[2-4])|(8[7-8])|(98))[0-9]{8})|(70[356][0-9]{7}))\b)|(\b\+?1((((3[0-2])|(45)|(5[5-6])|(6[6-7])|(71)|(7[5-6])|(8[5-6]))[0-9]{8})|(70[4789][0-9]{7}))\b)|(\b\+?1((33[0-9])|(49[0-9])|(53[0-9])|(70[0-2])|(73[0-9])|(77[0-9])|(80[0-9])|(81[0-9])|(89[0-9])|(91)[0-9]|(99[0-9]))([0-9]{7})\b)/g;
let verify_Mobile_all_RegularExpression = /\+?((1[0-9]{10})|(10648[0-9]{8})|([0-9]{12,15}))/g;
let verify_MobileAndIot_RegularExpression = /(\b\+?1((((3[4-9])|(47)|(5[0-2])|(5[7-9])|(65)|(72)|(78)|(8[2-4])|(8[7-8])|(98))[0-9]{8})|(70[356][0-9]{7}))\b)|(\b\+?1((((3[0-2])|(45)|(5[5-6])|(6[6-7])|(71)|(7[5-6])|(8[5-6]))[0-9]{8})|(70[4789][0-9]{7}))\b)|(\b\+?1((33[0-9])|(49[0-9])|(53[0-9])|(70[0-2])|(73[0-9])|(77[0-9])|(80[0-9])|(81[0-9])|(89[0-9])|(91)[0-9]|(99[0-9]))([0-9]{7})\b)|(\b\+?1((064[0-9]{9})|(44[0-9]{10}))\b)/g;
let verify_Mobile_Iot_RegularExpression = /\+?1((064[0-9]{9})|(44[0-9]{10}))/g;
let verify_Mobile_YD_RegularExpression = /\+?1((((3[5-9])|(47)|(48)|(5[0-2])|(54)|(5[7-9])|(65)|(72)|(78)|(8[2-4])|(8[7-8])|(98))[0-9]{8})|(((34[0-8])|(70[356]))[0-9]{7}))/g;
let verify_Mobile_LT_RegularExpression = /\+?1((((23)|(3[0-2])|(45)|(46)|(5[5-6])|(6[6-7])|(71)|(7[5-6])|(8[5-6]))[0-9]{8})|(70[4789][0-9]{7}))/g;
let verify_Mobile_DX_RegularExpression = /\+?1((((33)|(49)|(53)|(62)|(73)|(74)|(77)|(79)|(80)|(81)|(89)|(91)|(95)|(97)|(99))[0-9]{8})|(((349)|(410)|(70[0-2]))[0-9]{7}))/g;
// 手机号检测（正则）
let verify_Mobile_isTrue = /^((1[0-9]{10})|(10648[0-9]{8})|(00[0-9]{3,20}))$/

let tevCode = {
  'statCode0': {
    "errorcode": "0",
    "errormsg": "提交成功",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode-1': {
    "errorcode": "-1",
    "errormsg": "提交错误",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode1': {
    "errorcode": "1",
    "errormsg": "警告",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode100': {
    "errorcode": "100",
    "errormsg": "提交成功",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode400': {
    "errorcode": "400",
    "errormsg": "APIKey错误",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode401': {
    "errorcode": "401",
    "errormsg": "返回类型错误",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode402': {
    "errorcode": "402",
    "errormsg": "查询失败",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode403': {
    "errorcode": "403",
    "errormsg": "访问次数超限",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode404': {
    "errorcode": "404",
    "errormsg": "API参数错误",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode405': {
    "errorcode": "405",
    "errormsg": "账户余额不足",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode406': {
    "errorcode": "406",
    "errormsg": "请确认您的访问地址是否正确",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode408': {
    "errorcode": "408",
    "errormsg": "IP与APIKEY没有绑定",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode200': {
    "errorcode": "200",
    "errormsg": "查无记录",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statCode107': {
    "errorcode": "107",
    "errormsg": "同一样本重复调用次数达到上限",
    "intfin": "statCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statResult01': {
    "errorcode": "01",
    "errormsg": "正常在用",
    "intfin": "statResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statResult02': {
    "errorcode": "02",
    "errormsg": "停机",
    "intfin": "statResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statResult03': {
    "errorcode": "03",
    "errormsg": "在网但不可用",
    "intfin": "statResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statResult04': {
    "errorcode": "04",
    "errormsg": "销号",
    "intfin": "statResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statResult05': {
    "errorcode": "05",
    "errormsg": "未启用",
    "intfin": "statResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statResult1': {
    "errorcode": "1",
    "errormsg": "正常在用",
    "intfin": "statResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statResult2': {
    "errorcode": "2",
    "errormsg": "销户",
    "intfin": "statResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statResult3': {
    "errorcode": "3",
    "errormsg": "停机",
    "intfin": "statResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statResult4': {
    "errorcode": "4",
    "errormsg": "未启用",
    "intfin": "statResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statIsTrans0': {
    "errorcode": "0",
    "errormsg": "否",
    "intfin": "statIsTrans",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statIsTrans1': {
    "errorcode": "1",
    "errormsg": "是",
    "intfin": "statIsTrans",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statOTeleTp1': {
    "errorcode": "1",
    "errormsg": "移动",
    "intfin": "statOTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statOTeleTp2': {
    "errorcode": "2",
    "errormsg": "联通",
    "intfin": "statOTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statOTeleTp3': {
    "errorcode": "3",
    "errormsg": "电信",
    "intfin": "statOTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statTeleTp1': {
    "errorcode": "1",
    "errormsg": "移动",
    "intfin": "statTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statTeleTp2': {
    "errorcode": "2",
    "errormsg": "联通",
    "intfin": "statTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statTeleTp3': {
    "errorcode": "3",
    "errormsg": "电信",
    "intfin": "statTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statOTeleTp00': {
    "errorcode": "00",
    "errormsg": "移动",
    "intfin": "statOTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statOTeleTp01': {
    "errorcode": "01",
    "errormsg": "电信",
    "intfin": "statOTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statOTeleTp02': {
    "errorcode": "02",
    "errormsg": "联通",
    "intfin": "statOTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statTeleTp00': {
    "errorcode": "00",
    "errormsg": "移动",
    "intfin": "statTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statTeleTp01': {
    "errorcode": "01",
    "errormsg": "电信",
    "intfin": "statTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'statTeleTp02': {
    "errorcode": "02",
    "errormsg": "联通",
    "intfin": "statTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode0': {
    "errorcode": "0",
    "errormsg": "提交成功",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode-1': {
    "errorcode": "-1",
    "errormsg": "提交错误",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode1': {
    "errorcode": "1",
    "errormsg": "警告",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode100': {
    "errorcode": "100",
    "errormsg": "提交成功",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode400': {
    "errorcode": "400",
    "errormsg": "APIKey错误",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode401': {
    "errorcode": "401",
    "errormsg": "返回类型错误",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode402': {
    "errorcode": "402",
    "errormsg": "查询失败",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode403': {
    "errorcode": "403",
    "errormsg": "访问次数超限",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode404': {
    "errorcode": "404",
    "errormsg": "API参数错误",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode405': {
    "errorcode": "405",
    "errormsg": "账户余额不足",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode406': {
    "errorcode": "406",
    "errormsg": "请确认您的访问地址是否正确",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode408': {
    "errorcode": "408",
    "errormsg": "IP与APIKEY没有绑定",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndCode200': {
    "errorcode": "200",
    "errormsg": "查无记录",
    "intfin": "mobile2ndCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndResult00': {
    "errorcode": "00",
    "errormsg": "是二次放号",
    "intfin": "Mobile2ndResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndResult01': {
    "errorcode": "01",
    "errormsg": "不是二次放号",
    "intfin": "Mobile2ndResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndResult0': {
    "errorcode": "0",
    "errormsg": "用户入网日期大于输入日期",
    "intfin": "Mobile2ndResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndResult1': {
    "errorcode": "1",
    "errormsg": "用户入网日期小于或等于输入日期",
    "intfin": "Mobile2ndResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndResult2': {
    "errorcode": "2",
    "errormsg": "电信无用户入网日期",
    "intfin": "Mobile2ndResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndIsTrans0': {
    "errorcode": "0",
    "errormsg": "否",
    "intfin": "Mbile2ndIsTrans",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndIsTrans1': {
    "errorcode": "1",
    "errormsg": "是",
    "intfin": "Mobile2ndIsTrans",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndOTeleTp1': {
    "errorcode": "1",
    "errormsg": "移动",
    "intfin": "Mobile2ndOTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndOTeleTp2': {
    "errorcode": "2",
    "errormsg": "联通",
    "intfin": "Mobile2ndOTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndOTeleTp3': {
    "errorcode": "3",
    "errormsg": "电信",
    "intfin": "Mobile2ndOTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndTeleTp1': {
    "errorcode": "1",
    "errormsg": "移动",
    "intfin": "Mobile2ndTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndTeleTp2': {
    "errorcode": "2",
    "errormsg": "联通",
    "intfin": "Mobile2ndTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndTeleTp3': {
    "errorcode": "3",
    "errormsg": "电信",
    "intfin": "Mobile2ndTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndOTeleTp00': {
    "errorcode": "00",
    "errormsg": "移动",
    "intfin": "Mobile2ndOTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndOTeleTp02': {
    "errorcode": "02",
    "errormsg": "联通",
    "intfin": "Mobile2ndOTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndOTeleTp01': {
    "errorcode": "01",
    "errormsg": "电信",
    "intfin": "Mobile2ndOTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndTeleTp00': {
    "errorcode": "00",
    "errormsg": "移动",
    "intfin": "Mobile2ndTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndTeleTp02': {
    "errorcode": "02",
    "errormsg": "联通",
    "intfin": "Mobile2ndTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'mobile2ndTeleTp01': {
    "errorcode": "01",
    "errormsg": "电信",
    "intfin": "Mobile2ndTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode00': {
    "errorcode": "00",
    "errormsg": "查询成功",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode01': {
    "errorcode": "01",
    "errormsg": "XXX、XXX参数不能为空",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode02': {
    "errorcode": "02",
    "errormsg": "xxx、xxxx格式传递出错应该是XXX应该是XXXXX格式",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode03': {
    "errorcode": "03",
    "errormsg": "服务端错误",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode04': {
    "errorcode": "04",
    "errormsg": "时间误差在正负20分钟以内，当前发送的连接已超时",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode09': {
    "errorcode": "09",
    "errormsg": "机构验证出错",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode10': {
    "errorcode": "10",
    "errormsg": "ip无权限访问本接口",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode11': {
    "errorcode": "11",
    "errormsg": "机构密钥错误",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode13': {
    "errorcode": "13",
    "errormsg": "余额不足",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode14': {
    "errorcode": "14",
    "errormsg": "查无记录",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode15': {
    "errorcode": "15",
    "errormsg": "序列号重复",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode18': {
    "errorcode": "18",
    "errormsg": "运营商未授权",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triCode-1': {
    "errorcode": "-1",
    "errormsg": "运营商未授权",
    "intfin": "triCode",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triResult00': {
    "errorcode": "00",
    "errormsg": "手机号、证件号、姓名均一致",
    "intfin": "triResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triResult01': {
    "errorcode": "01",
    "errormsg": "手机号一致，证件号和姓名不一致",
    "intfin": "triResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triResult02': {
    "errorcode": "02",
    "errormsg": "手机号和证件号一致，姓名不一致",
    "intfin": "triResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triResult03': {
    "errorcode": "03",
    "errormsg": "手机号和姓名一致，证件号不一致",
    "intfin": "triResult",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triTeleTp1': {
    "errorcode": "1",
    "errormsg": "中国电信",
    "intfin": "triTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triTeleTp2': {
    "errorcode": "2",
    "errormsg": "中国联通",
    "intfin": "triTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
  'triTeleTp3': {
    "errorcode": "3",
    "errormsg": "中国移动",
    "intfin": "triTeleTp",
    "lasttime": "2020-05-06 17:23:52",
    "type": "0"
  },
};

export {
  paramsToFormData,
  compare,
  GetRandomNum,
  validateValue,
  formatJSON,
  verify_Mobile_all_RegularExpression,
  verify_MobileAndIot_RegularExpression,
  verify_Mobile_YD_RegularExpression,
  verify_Mobile_LT_RegularExpression,
  verify_Mobile_DX_RegularExpression,
  verify_Mobile_Iot_RegularExpression,
  verify_Mobile_RegularExpression,
  verify_Mobile_isTrue,
  tevCode
}
