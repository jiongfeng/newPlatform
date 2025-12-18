import Layout from "@/layout";
import XEUtils from "xe-utils";

const menuMap = {
  // 首页看板写在代码里，不在此配置

  // 客户管理
  agentManageIcon: "el-icon-user-solid", // 客户管理图标
  customerInfo: () => import('@/views/account/Agent'), // 客户信息管理 add by lyb 2021.1.13
  agentinfo: () => import('@/views/account/Agentnew'),  //客户信息管理 add by wcy 20230704
  agentpayment: () => import('@/views/account/agentpayment'), // 客户充值流水 add by lyb 2021.1.13
  agentAccount: () => import('@/views/account/accountManage'), // 登录用户管理
  accountinfo: () => import('@/views/account/Accountnew'),//登录用户管理 add by wcy 20230801
  loginJnl: () => import('@/views/account/loginJnl'), // 用户登录流水
  operJnl: () => import('@/views/account/operJnl'), // 用户操作流水

  // 权限管理
  grantIcon: "lock", // 权限管理图标
  function: () => import('@/views/permission/function'), // 功能权限定义
  menu: () => import('@/views/permission/menu'), // 菜单权限定义
  role: () => import('@/views/permission/role'), // 用户角色定义
  version: () => import('@/views/permission/version'), // 更新日志管理

  // 短信账号
  SMSaccountIcon: 'el-icon-edit-outline', // 短信账号图标
  user: () => import('@/views/SMSaccoung/user'), // 短信账号管理
  ruserprdt: () => import('@/views/SMSaccoung/ruserprdt'), // 账号可用条数
  acnttrxjnl: () => import('@/views/SMSaccoung/acnttrxjnl'), // 条数变更流水
  showcustaccount: () => import('@/views/SMSaccoung/showcustaccount'), // 当前在线账号

  // 短信发送
  SMSSendingIcon: 'el-icon-message', // 短信发送图标
  sndgnrsms: () => import('@/views/SMSSending/sndgnrsms'),// 普通短信
  sndrcysms_add: () => import('@/views/SMSSending/sndrcysms_add'),// 循环短信 add by wcy 20230620
  sndrcysms_cycle: () => import('@/views/SMSSending/sndrcysms_cycle'),// 批量循环短信 add by zhy 20230625
  sndtestsms: () => import('@/views/SMSSending/sndtestsms'),// 短信测试
  sndcustomsms: () => import('@/views/SMSSending/sndcustomsms'),// 定制短信
  sndbatsms_add: () => import('@/views/SMSSending/sndbatsms_add'),// 批量短信
  sndrcysms: () => import('@/views/SMSSending/sndrcysms'),// 定时短信查询
  sndbatsms: () => import('@/views/SMSSending/sndbatsms'),// 批量短信查询
  sndrcysms_detail: () => import('@/views/SMSSending/sndrcysms_detail'),// 新增循环短信 add by zhy 20230626

  // 短信查询
  SMSqueryIcon: 'el-icon-search', // 短信查询图标
  mtquery: () => import('@/views/SMSquery/mtquery'), // 下行短信查询
  moquery: () => import('@/views/SMSquery/moquery'), // 上行短信查询
  stsfeequery: () => import('@/views/SMSquery/stsfeequery'), // 历史数据查询 add by zhy 20230625
  resendquery: () => import('@/views/SMSquery/resendquery'), // 重发短信查询 add by zhy 20230625
  batsms_intf: () => import('@/views/SMSquery/batsms_intf'), // 接口批量短信查询 add by zhy 20230625
  stfailresndquery: () => import('@/views/SMSquery/stfailresndquery'), // 状态失败重发流水查询 add by zhy 20230625
  asmswaitquery: () => import('@/views/SMSquery/asmswaitquery'), // 人工审核短信查询
  sendfailquery: () => import('@/views/SMSquery/sendfailquery'), // 通道发送失败查询
  submitfailquery: () => import('@/views/SMSquery/submitfailquery'), // 用户提交失败查询
  asmsqueue: () => import('@/views/SMSquery/asmsqueue'), // 待发送短信查询
  stsrealdailyquer: () => import('@/views/SMSquery/stsrealdailyquer'), // 实时统计
  stsbusinessquery: () => import('@/views/SMSquery/stsbusinessquery'), // 业务统计
  batsms_intf_tim: () => import('@/views/SMSquery/batsms_intf_tim'), // 业务统计


  // 短信通道
  SMSchannelIcon: 'el-icon-attract', // 短信通道图标
  channel: () => import('@/views/SMSchannel/channel'), // 通道管理
  channelgroup: () => import('@/views/SMSchannel/channelgroup'), // 通道组管理
  rchnlroute: () => import('@/views/SMSchannel/rchnlroute'), // 通道路由
  snoinfo: () => import('@/views/SMSchannel/snoinfo'), // 上行短信路由
  signextmap: () => import('@/views/SMSchannel/signextmap'), // 签名扩展映射
  showchnlaccount: () => import('@/views/SMSchannel/showchnlaccount'), // 通道登录状态

  // 产品计费
  ProductbillingIcon: 'el-icon-suitcase',
  productmanage: () => import('@/views/Productbilling/productmanage/productmanage'),

  // 名单管理
  PhoneListIcon: 'el-icon-tickets', // 名单管理图标
  addlstinfo: () => import('@/views/PhoneList/addlstinfo'),
  ipblacklist: () => import('@/views/PhoneList/ipblacklist'),
  phaccmap: () => import('@/views/PhoneList/phaccmap'),
  phlstinfo: () => import('@/views/PhoneList/phlstinfo'),
  phonelistquery: () => import('@/views/PhoneList/phonelistquery'),
  blacklist: () => import('@/views/PhoneList/blacklist'),
  blacklistquery: () => import('@/views/PhoneList/blacklistquery'),
  signblacklist: () => import('@/views/PhoneList/signblacklist'),

  // 其他管理 add by zhy 20230625
  otherIcon: 'el-icon-data-analysis',
  smsrvaldtime: () => import('@/views/SMSother/smsrvaldtime'), //夜间禁发管理 add by zhy 20230625
  motd: () => import('@/views/SMSother/motd'), //退订代码 add by zhy 20230625
  phtrs: () => import('@/views/SMSother/phtrs'),  //携号转网 add by zhy 20230714
  mocd: () => import('@/views/SMSother/mocd'), // 上行代码
  stat: () => import('@/views/SMSother/stat'), // 状态报告


  // 渠道管理 add by zhy 20230625
  ChannelmanmentIcon: 'el-icon-s-unfold',
  channelmanage: () => import('@/views/channelmanage/channelmanage'), //渠道管理 add by zhy 20230625
  businesschannel: () => import('@/views/channelmanage/businesschannel'), //业务渠道管理 add by zhy 20230721

  // 三要素管理 add by zhy 20230625
  TheremanageIcon: 'el-icon-share',
  checktri: () => import('@/views/Theremanage/checktri'), //三要素验证 add by zhy 20230625
  trijournal: () => import('@/views/Theremanage/trijournal'), //三要素验证流水 add by zhy 20230625
  statjournal: () => import('@/views/Theremanage/statjournal'), //手机号验证流水 add by zhy 20230625
  twicejournal: () => import('@/views/Theremanage/twicejournal'), //二次卡验证流水 add by zhy 20230625
  reportfororg: () => import('@/views/Theremanage/reportfororg'), //计费报表（按机构） add by zhy 20230625
  reportforintf: () => import('@/views/Theremanage/reportforintf'), //计费报表（按接口） add by zhy 20230625
  reportforchnl: () => import('@/views/Theremanage/reportforchnl'), //计费报表（按渠道） add by zhy 20230625
  checktri_add: () => import('@/views/Theremanage/checktri_add'), //三要素验证新增 add by zhy 20230625

  // 签约查询 add by zhy 20230625
  SigningIcon: 'el-icon-edit',
  signedquery: () => import('@/views/Signing/signedquery'), //签约查询 add by zhy 20230625
  signestitution: () => import('@/views/Signing/signestitution'), //签约报表（按机构） add by zhy 20230625
  signedoperator: () => import('@/views/Signing/signedoperator'), //签约报表（按机构） add by zhy 20230625

  // 模板内容
  templateContentIcon: 'el-icon-postcard', // 模板内容图标
  btplprm: () => import('@/views/TemplateContent/btplprm'),//模板变量定义
  bcontmdl: () => import('@/views/TemplateContent/bcontmdl'),//关键词优先级
  bconttpl: () => import('@/views/TemplateContent/bconttpl'),//变量模板

  // TODO

  // 基础配置
  // add by lzh 2021.12.22
  BasicconfigIcon: "el-icon-setting", // 基础配置图标
  intfconf: () => import('@/views/basic/intfconf'), // 接口模板
  phoneset: () => import('@/views/basic/phoneset'), // 运营商归属
  phonearea: () => import('@/views/basic/phonearea'), // 号码归属地
  bkeyword: () => import('@/views/basic/bkeyword'), // 内容敏感词
  intfrspcode: () => import('@/views/basic/intfrspcode'), // 接口状态码
  sysconfig: () => import('@/views/basic/sysconfig'), // 其他运行参数

  // 业务统计
  //  add by lzh 2022.1.11
  StatisticsIcon: "el-icon-s-data", // 业务统计图标
  stsdailyquery: () => import('@/views/statistics/stsdailyquery'), // 短信统计（按客户）
  stschnlquery: () => import('@/views/statistics/stschnlquery'), // 短信统计（按通道）
  stssgndailyquery: () => import('@/views/statistics/stssgndailyquery'), // 短信统计（按签名）
  stsmixdailyquery: () => import('@/views/statistics/stsmixdailyquery'), // 渠道统计
  stsprdtyquery: () => import('@/views/statistics/stsprdtyquery'), // 产品统计（多维度）
  stsoperyquery: () => import('@/views/statistics/stsoperyquery'), // 运营商统计（多维度）
  stsmoquery: () => import('@/views/statistics/stsmoquery'), // 上行交易统计报表
  stsstatdaily: () => import('@/views/statistics/stsstatdaily'), // 失败状态报告
  stsresendquery: () => import('@/views/statistics/stsresendquery'), // 短信重发报表
  stsfailquery: () => import('@/views/statistics/stsfailquery'), // 通道发送失败统计
  stsrjctquery: () => import('@/views/statistics/stsrjctquery'), // 用户提交失败统计
  erdssumquery: () => import('@/views/statistics/erdssumquery'), // 重推状态汇总统计

  // 文件处理
  DocumentprocessIcon: 'el-icon-folder',
  dataimp: () => import('@/views/documentprocess/dataimp'),

  // 监控平台
  monitoringPltIcon: 'el-icon-monitor', // 监控平台图标
  ramQueue: () => import('@/views/monitoringPlt/ramQueue'), // 内存队列
  timeSharingCurve: () => import('@/views/monitoringPlt/timeSharingCurve'), // 分时曲线
  reaTimeSummary: () => import('@/views/monitoringPlt/reaTimeSummary'), // 实时汇总
  applicationNode: () => import('@/views/monitoringPlt/applicationNode'), // 应用节点
  timeSharingSta: () => import('@/views/monitoringPlt/timeSharingSta'), // 分时对比
  chnlWarningFlow: () => import('@/views/monitoringPlt/chnlWarningFlow'), // 通道预警流水
  chnlLoginFlow: () => import('@/views/monitoringPlt/chnlLoginFlow'), // 通道登录等处流水

  // 文档页面写在代码里，不在此配置
}

export function generateArray2Tree(array) {
  return XEUtils.toArrayTree(array, {
    key: "menuid",
    parentKey: "pmenuid",
    children: "secondSubmenu",
    sortKey: "sort",
  })
}

export function generateMyRoutes(list) {
  const routes = []
  list.forEach(item => {
    const temp = {}
    if (item.secondSubmenu.length === 0) {
      temp.path = '/' + item.menukey
      temp.component = menuMap[item.menukey]
      temp.name = item.menukey // add by zhy menunm修改成menukey，页面缓存生效
      temp.meta = {
        title: item.menunm
      };
      if (item.menukey === "checktri_add") {
        temp.hidden = true;
      }
    } else {
      temp.path = item.menukey
      temp.component = Layout
      temp.redirect = 'noRedirect'
      let icon = menuMap[item.menukey + 'Icon']
      temp.name = item.menukey  // add by zhy 20231020 menunm修改成menukey，页面缓存生效
      temp.meta = {
        title: item.menunm,
        icon: icon
      }
      temp.children = generateMyRoutes(item.secondSubmenu)
    }
    routes.push(temp)
  })
  return routes
}

