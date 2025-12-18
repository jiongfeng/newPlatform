/**
 * Created by Gavin on 2017/5/29.
 */

/* 修改url为自动获取 本地调试用下面的url 线上（生产）环境用上面的url*/
 var base_url = "http://" + window.location.hostname + ":8001";
 var image_url = "http://" + window.location.hostname + ':8001/UFile/Sms/';
 var base_url = "http://1.13.158.129:8001";
 var image_url = "http://1.13.158.129:8001/UFile/Sms/";
// 
//调用一下url原地址
export var use_image_url = image_url + '';
export var use_base_url = base_url + '';
//调用callFunc函数
export var common_callFunc = base_url + '/Sms/SmsTcp/callFunc';
/* 下拉共通部分url */
export var account_getuserstat = base_url + '/Users/getcuruserinfo';
export var common_getentplist = base_url + '/Entp/getEntpNoLst';
export var common_getuserlist = base_url + '/Sms/Cust/getCustNoLst';    // 获取短信账号列表
export var common_getuserlista = base_url + '/Sms/Cust/getCustNosByAgent';
export var common_getprdtlist = base_url + '/Sms/Prdt/getPrdtIdLst';
export var common_getchnllist = base_url + '/Sms/Chnl/getChnlNoLst';
export var common_getchnlgrplist = base_url + '/Sms/ChnlGrp/getChnlGrpNoLst';
export var common_getuserlvllist = base_url + '/Sms/SysPrm/getPrmCodeLst';
export var common_getusrtypelist = base_url + '/Sms/SysPrm/getPrmCodeLst';
export var common_getindylist = base_url + '/Sms/Indy/getIndyNoLst';
export var common_getphlstlist = base_url + '/Sms/PhoneLst/getLstcodeLst';
export var common_getbtplprmlist = base_url + '/Sms/TplPrm/getPrmCodeLst';
export var common_getprovincelist = base_url + '/Sms/Province/getProvinceLst';
export var common_getarealist = base_url + '/Sms/Province/getAreaLst'; // 获取省份对应的地市列表 add by sys 20210514 //经检查，该接口无效，rchnlroute.vue页面写了但是没有调用 edit by wcy 20230914
export var common_getuserlstbyentp = base_url + '/Users/getUserLstByEntp';  //根据机构获取登录用户列表 add by wcy 20230808

// 下面三个接口没有后端文件，前端也没在使用 edit by wcy 20230620
// export var common_getmbusslist = base_url + '/CallPmt/MBuss/getLst';
// export var common_getmprdtlist = base_url + '/CallPmt/MPrdt/getLst';
// export var common_getmchnllist = base_url + '/CallPmt/MChnl/getLst';
export var common_WaitingCnt = base_url + '/Sms/SmsTcp/callFunc';
export var common_getkwtaglist = base_url + '/Sms/KwTag/getLst'; // 公共敏感词列表 add by hxl 20190823

/* 1.客户管理 */
/* 1.1客户或企业管理 */
export var agent_getagentList = base_url + '/Entp/getEntpList';
export var agent_delinfo = base_url + '/Entp/delEntp';
export var agent_getinfo = base_url + '/Entp/getEntpInfo';
export var agent_addinfo = base_url + '/Entp/addentpinfo';
export var agent_updateinfo = base_url + '/Entp/updEntpInfo';
export var agent_startorstop = base_url + '/Entp/batUpdEntpStat';
export var agent_getchildlist = base_url + '/Entp/getChildEntpLst';
export var agent_getlist = base_url + '/Entp/getEntpList';

/* 1.2账号管理 */
export var account_getuserlist = base_url + '/Users/getuserlist';
export var account_getuserinfo = base_url + '/Users/getuserinfo';
export var account_adduserinfo = base_url + '/Users/adduser';
export var account_updateuserinfo = base_url + '/Users/upduserinfo';
export var account_updateuseravatar = base_url + '/Users/upduseravatar'; //单独修改用户头像 add by sz 20211002
export var account_updateuserphone = base_url + '/Users/upduserphone'; //单独修改用户手机号 add by sz 20211002
export var account_deleteuserinfo = base_url + '/Users/deluser';
export var account_getrolelist = base_url + '/Grant/getgrantgplist';
export var account_adduserroles = base_url + '/Users/addusergrant2';
export var account_addusergrant = base_url + '/Users/addusergrant';
export var account_adduser2group = base_url + '/Users/adduser2grp';
export var account_rmvuser4grp = base_url + '/Users/rmvuser4grp';
export var account_delusergrant = base_url + '/Users/delusergrant';
export var account_getpermission = base_url + '/Users/getmenulist';
export var account_getgrouplist = base_url + '/Users/getgrplst';
export var account_saveusergrant = base_url + '/Users/setusergrant';
export var account_changepassword = base_url + '/Users/chgpwd';
export var account_resetpwd = base_url + '/Users/resetpwd';

export var account_userlogin = base_url + '/Users/userlogin';
export var account_getLoginJnl = base_url + '/Users/getLoginJnl';  // 获取用户登录流水 add by zhj 20190308
export var account_getOperJnl = base_url + '/Users/getOperJnl';    // 获取用户操作流水 add by zhj 20190308

export var account_getlock = base_url + '/Users/getLock';          // 获取并发锁 node by zhl on 2018/10/26
export var account_dellock = base_url + '/Users/removeLock';       // 删除并发锁 node by zhl on 2018/10/26

export var user_getnodeinfo = base_url + '/Sms/Cust/getNodeInfo';   //后端无此接口 edit by wcy 20230914

/* 2.短信 */

/* 2.11 签名黑名单 */
export var signblacklist_getlist = base_url + '/Sms/SignBLst/getList';
export var signblacklist_delinfo = base_url + '/Sms/SignBLst/updStat';
export var signblacklist_getinfo = base_url + '/Sms/SignBLst/getDetail';
export var signblacklist_addinfo = base_url + '/Sms/SignBLst/save';
export var signblacklist_updateinfo = base_url + '/Sms/SignBLst/save';
export var signblacklist_startorstop = base_url + '/Sms/SignBLst/updStat';

/* 2.12 手机名单定义 */
export var phlstinfo_getlist = base_url + '/Sms/PhoneLst/getList';
export var phlstinfo_getinfo = base_url + '/Sms/PhoneLst/getDetail';
export var phlstinfo_addinfo = base_url + '/Sms/PhoneLst/save';
export var blacklist_addinfo = base_url + '/Sms/PhoneLst/saveBlacklist';
export var phlstinfo_updateinfo = base_url + '/Sms/PhoneLst/save';
export var phlstinfo_deleteinfo = base_url + '/Sms/PhoneLst/updPhLstStat';
export var phlstinfo_startorstop = base_url + '/Sms/PhoneLst/updPhLstStat';   //启用停用
export var phlstinfo_excel = base_url + '/Sms/PhoneLst/exportPhoneLst';

/* 2.13 IP地址黑名单 */
export var ipblacklist_getlist = base_url + '/Sms/IpBLst/getList';
export var ipblacklist_delinfo = base_url + '/Sms/IpBLst/updStat';
export var ipblacklist_getinfo = base_url + '/Sms/IpBLst/getDetail';
export var ipblacklist_addinfo = base_url + '/Sms/IpBLst/save';
export var ipblacklist_updateinfo = base_url + '/Sms/IpBLst/save';
export var ipblacklist_startorstop = base_url + '/Sms/IpBLst/updStat';   //启用停用

/* 2.14 手机号码名单 */
export var phonelist_getlist = base_url + '/Sms/PhoneLst/getPhoneLst';
export var phonelist_delinfo = base_url + '/Sms/PhoneLst/delPhone4Lst';
export var phonelist_addinfo = base_url + '/Sms/PhoneLst/addPhone4Lst';
export var phonelist_phoneinfo = base_url + '/Sms/PhoneLst/getLst4Phone';
export var phonelist_import = base_url + '/Sms/PhoneLst/import';

/* 2.15 手机名单映射 */
export var phaccmap_getlist = base_url + '/Sms/PhoneLst/getLstMapLst';
export var phaccmap_getinfo = base_url + '/Sms/PhoneLst/getLstMapDetail';
export var phaccmap_delinfo = base_url + '/Sms/PhoneLst/batUpdStatLstMap';
export var phaccmap_addinfo = base_url + '/Sms/PhoneLst/saveLstMap';
export var phaccmap_updateinfo = base_url + '/Sms/PhoneLst/saveLstMap';
export var phaccmap_startorstop = base_url + '/Sms/PhoneLst/batUpdStatLstMap';

/*2.16 通讯录任务*/
export var addresslist_getlist = base_url + '/Sms/AddrBook/getGrpLst';
export var addresslist_delinfo = base_url + '/Sms/AddrBook/updGrpStat';
export var addresslist_getinfo = base_url + '/Sms/AddrBook/getGrpInfo';
export var addresslist_addinfo = base_url + '/Sms/AddrBook/saveGrp';
export var addresslist_updateinfo = base_url + '/Sms/AddrBook/saveGrp';
export var addresslist_startorstop = base_url + '/Sms/AddrBook/updGrpStat';
export var addresslist_import = base_url + '/Sms/AddrBook/import';

/*2.17 通讯录明细*/
export var addrbook_getlist = base_url + '/Sms/AddrBook/getAddrList';
export var addrbook_delinfo = base_url + '/Sms/AddrBook/updAddrStat';
export var addrbook_getinfo = base_url + '/Sms/AddrBook/getAddrInfo';
export var addrbook_addinfo = base_url + '/Sms/AddrBook/saveAddr';
export var addrbook_updateinfo = base_url + '/Sms/AddrBook/saveAddr';
export var addrbook_startorstop = base_url + '/Sms/AddrBook/updAddrStat';


/* 2.21 模板短信-模板变量定义 */
export var btplprm_getlist = base_url + '/Sms/TplPrm/getList';
export var btplprm_getinfo = base_url + '/Sms/TplPrm/getDetail';
export var btplprm_delinfo = base_url + '/Sms/TplPrm/updStat';
export var btplprm_addinfo = base_url + '/Sms/TplPrm/save';
export var btplprm_updateinfo = base_url + '/Sms/TplPrm/save';
export var btplprm_startorstop = base_url + '/Sms/TplPrm/updStat';

/* 2.22 模板短信-模板内容 */
export var bconttpl_getlist = base_url + '/Sms/ContTpl/getList';
export var bconttpl_getinfo = base_url + '/Sms/ContTpl/getDetail';
export var bconttpl_delinfo = base_url + '/Sms/ContTpl/updStat';
export var bconttpl_addinfo = base_url + '/Sms/ContTpl/save';
export var bconttpl_updateinfo = base_url + '/Sms/ContTpl/save';
export var bconttpl_startorstop = base_url + '/Sms/ContTpl/updStat';
export var bconttpl_auditok = base_url + '/Sms/ContTpl/auditOk';
export var bconttpl_auditfail = base_url + '/Sms/ContTpl/auditFail';
export var bconttpl_checktemplate = base_url + '/Sms/ContTpl/checkBCont';
export var bconttpl_checkkeyword = base_url + '/Sms/ContTpl/chkKeyWord';
export var bconttpl_addcont = base_url + '/Sms/ContTpl/addCont4Cust';  //保存为内容模板

/* 2.23 模板短信-申请审核 */
export var atplapply_getlist = base_url + '/Sms/TplApply/getList';
export var atplapply_getinfo = base_url + '/Sms/TplApply/getDetail';
export var atplapply_auditokbatch = base_url + '/Sms/TplApply/batAuditOk';
export var atplapply_auditfailbatch = base_url + '/Sms/TplApply/batAuditFail';
export var atplapply_auditok = base_url + '/Sms/ContTpl/auditOk';
export var atplapply_auditfail = base_url + '/Sms/ContTpl/auditFail';

/* 2.24 模板短信-用户等登记 */
export var busertpl_getlist = base_url + '/Sms/UserTpl/getList';
export var busertpl_getReferContTplLst = base_url + '/Sms/UserTpl/getReferContTplLst';
export var busertpl_startorstop = base_url + '/Sms/UserTpl/updStat';
export var busertpl_referconttplsave = base_url + '/Sms/UserTpl/referContTplSave';

/* 2.25 模板短信-关键模板管理 */
export var bcontmdl_save = base_url + '/Sms/ContMdl/save';
export var bcontmdl_getdetail = base_url + '/Sms/ContMdl/getDetail';
export var bcontmdl_getlist = base_url + '/Sms/ContMdl/getLst';
export var bcontmdl_updstat = base_url + '/Sms/ContMdl/updStat';
export var bcontmdl_del = base_url + '/Sms/ContMdl/del';

/* 2.41 短信管理-下行短信查询 */
export var mtquery_getlist = base_url + '/Sms/SmsTcp/callFunc';
export var mtquery_getinfo = base_url + '/Sms/SmsTcp/callFunc';
export var mtquery_resend = base_url + '/Sms/SmsTcp/callFunc';
export var mtquery_excel = base_url + '/Sms/SmsExport/exportMt';
export var mtquery_sndstate = base_url + '/Sms/SmsTcp/callFunc'; // 推送状态 add by hxl 20191128
export var mtquery_reissSnd = base_url + '/Sms/SmsTcp/callFunc'; // 人工补发 add by hxl 20191128
export var mtquery_unkquery = base_url + '/Sms/SmsTcp/callFunc'; // 失败重发流水 add by sys 20200414
export var mtquery_cnvrquery = base_url + '/Sms/SmsTcp/callFunc'; // 状态转换流水 add by zzw 20200417
export var channel_getLst = base_url + '/Sms/InChnl/getLst';//获取渠道 add by zhy 20230703
export var batsms_timing_getlst = base_url + '/Sms/IntfSms/getSchlLst'; //获取接口批量定时查询 add by zhy 20230707

/* 2.42 短信管理-群发短信查询 */
export var batsmsquery_getlist = base_url + '/Sms/SmsTcp/callFunc';
export var batsmsquery_getinfo = base_url + '/Sms/SmsTcp/callFunc';

/* 2.43 短信管理-上行短信查询 */
export var moquery_getlist = base_url + '/Sms/SmsTcp/callFunc';
export var moquery_getinfo = base_url + '/Sms/SmsTcp/callFunc';
export var moquery_resend = base_url + '/Sms/SmsTcp/callFunc';
export var moquery_cncllist = base_url + '/Sms/SmsTcp/callFunc';
export var moquery_excel = base_url + '/Sms/SmsExport/exportMo';
export var moquery_unsubscribe = base_url + '/Sms/SmsTcp/callFunc';/* 新增退订 add by hxl 20190404 */
export var moquery_moresnd = base_url + '/Sms/ManualAct/moResnd';/* 新增批量重发 add by hxl 20190711 */ //没被调用 add by wcy 20230914
export var transaction_getlist  = base_url + '/Sms/SmsTcp/callFunc';
export var resend_getlist  = base_url + '/Sms/SmsTcp/callFunc'; //重发短信查询列表 add by zhy 20230706
export var sentbe_getlist = base_url + '/Sms/SmsTcp/callFunc'; //待发送短信查询 add by zhy 20230706

/* 2.44 短信管理-人工审核短信查询 */
export var asmswaitquery_getlist = base_url + '/Sms/SmsTcp/callFunc';
export var asmswaitquery_getinfo = base_url + '/Sms/SmsTcp/callFunc';
export var asmswaitquery_getvalidchannel = base_url + '/Sms/SmsTcp/callFunc';
export var asmswaitquery_check = base_url + '/Sms/SmsTcp/callFunc';
export var asmswaitquery_batcheck = base_url + '/Sms/SmsTcp/callFunc';
export var asmswaitquery_setundelivsms = base_url + '/Sms/SmsTcp/callFunc';
export var asmswaitquery_batcancel = base_url + '/Sms/SmsTcp/callFunc';
export var asmswaitquery_excel = base_url + '/Sms/SmsExport/exportWait';
export var asmswaitquery_pass = base_url + '/Sms/ManualAct/waitPass';
export var asmswaitquery_batRefuse = base_url + '/Sms/ManualAct/waitRefuse';

/* 2.45 短信管理-通道发送失败查询 */
export var sendfailquery_getlist = base_url + '/Sms/SmsTcp/callFunc';
export var sendfailquery_getinfo = base_url + '/Sms/SmsTcp/callFunc';
export var sendfailquery_resend = base_url + '/Sms/SmsTcp/callFunc';
export var sendfailquery_getvalidchannel = base_url + '/Sms/SmsTcp/callFunc';
export var sendfailquery_batresend = base_url + '/Sms/SmsTcp/callFunc';
export var sendfailquery_setundelivsms = base_url + '/Sms/SmsTcp/callFunc';
export var sendfailquery_batcancel = base_url + '/Sms/SmsTcp/callFunc';
export var sendfailquery_excel = base_url + '/Sms/SmsExport/exportFail';
export var sendfailquery_batResnd = base_url + '/Sms/ManualAct/failResnd';
export var sendfailquery_batRefuse = base_url + '/Sms/ManualAct/failRefuse';
export var sendfailquery_syncfailnow = base_url + '/Sms/SmsTcp/callFunc'; //通道发送失败立即同步 add by zhy 20230804

/* 2.46 短信管理-用户提交失败查询 */
export var stsfailquery_getlist = base_url + '/Sms/SmsTcp/callFunc';

/* 2.47 短信管理-用户提交失败查询 */
export var submitfailquery_getlist = base_url + '/Sms/SmsTcp/callFunc';
export var submitfailquery_getinfo = base_url + '/Sms/SmsTcp/callFunc';
export var submitfailquery_excel = base_url + '/Sms/SmsExport/exportRjct';

/* 2.48 短信管理-用户提交失败统计 */
export var stsrjctquery_getlist = base_url + '/Sms/SmsTcp/callFunc';

/* 2.49 短信管理-状态码表查询 */
export var intfrspcode_getlist = base_url + '/Sms/IntfRspCode/getList';
export var intfrspcode_delinfo = base_url + '/Sms/IntfRspCode/batDel';
export var intfrspcode_getinfo = base_url + '/Sms/IntfRspCode/getDetail';
export var intfrspcode_addinfo = base_url + '/Sms/IntfRspCode/save';
export var intfrspcode_updateinfo = base_url + '/Sms/IntfRspCode/save';

/* 5.50 短信管理-实时统计 add by hxl 20191127 */
export var stsrealdailyquery_getlist = base_url + '/Sms/DataRt/getRtSts'; //没有调用 edit by wcy 20230914
export var stsrealdailyquery_getChnllist = base_url + '/Sms/DataSts/sumRTimeChnlSnd';
export var stsrealdailyquery_getCustlist = base_url + '/Sms/DataSts/sumRTimeCustSmt';

// 获取业务统计数据 add by zzw 20200525
export var stsrealdailyquery_getbrtsts = base_url + '/Sms/DataRt/getBRtSts';    //没有调用 edit by wcy 20230914
// 获取业务统计中短信账号列表 add by czd 2020/5/29
export var stsrealdailyquery_dataRtCustLst = base_url + '/Sms/DataRt/dataRtCustLst';    //没有调用 edit by wcy 20230914
export var stsstatdaily_getlist = base_url + '/Sms/SmsTcp/callFunc'; // 获取状态报告类型列表 add by sys 20210531
export var stsprid_getlist = base_url + '/Sms/SmsTcp/callFunc'; // 获取产品报表列表 add by zhy 20230803
export var stsopery_getlist = base_url + '/Sms/SmsTcp/callFunc'; // 获取运营商列表 add by zhy 20230803
export var stsfee_getlist = base_url + '/Sms/StsData/qryStsFee'; // 计费统计报表列表 add by zhy 20230803
export var intfconf_save = base_url + "/Sms/Intf/updDvFee";  //计费调整保存 add by zhy 20230803
export var intfconf_getLst = base_url + "/Sms/Intf/getLst";  //获取调整总行机构数据流水 add by zhy 20230803
export var stsentpdailyquery_excel = base_url + '/Sms/StsData/exportDetpSts'; //增加按机构导出表单 add by gdc 20190829
export var stsinchnldailyquery_excel = base_url + '/Sms/StsData/exportPrdtSts'; //增加按渠道导出表单 add by syb 20210701
export var stsinftpdailyquery_excel = base_url + '/Sms/StsData/exportInfSts'; //增加按接口导出表单 add by hbj 20201026
export var stsmtstatdaily_excel = base_url + '/Sms/SmsExport/exportStatSts';   //失败状态报告统计报表导出 add by wcy 20230130
export var stsfeequery_excel = base_url + '/Sms/StsData/exportFeeSts'; // 增加导出计费统计报表 add by sys 20210112
export var stsfeePrdt_excel = base_url + '/Sms/StsData/qryStsPrdt'; // 渠道产品统计查询 add by sys 20210112
export var stsfeeInf_excel = base_url + '/Sms/StsData/qryStsInf'; // 接口统计 add by sys 20210112
export var stsmoquery_excel = base_url + '/Sms/StsData/qryStsMo'; // 上行内容统计 add by syb 20250218
export var stsmtmodaily_excel = base_url + '/Sms/StsData/exportMoSts';   //失败状态报告统计报表导出 add by wcy 20230130

/* 2.31 短信发送-普通短信 */
export var sndsms_send = base_url + '/Sms/SmsSnd/sndCommSms';
export var sndsms_getprdttypelist = base_url + '/Sms/Prdt/getRUserPrdtLst';
export var phoneSort_excel = base_url + '/Sms/PhoneSet/phoneSort';  //没有调用 edit by wcy 20230914
export var sndsms_getRelatedAccount = base_url + '/Entp/getRelatedAccount'; // 机构获取关联账号 add by zhy 20230704

/* 2.32 短信发送-定制短信 */
// export var sndcustomsms_send = base_url + '/Sms/SmsCustSnd/sndCustSms';
export var sndcustomsms_send = base_url + '/Sms/SmsSnd/sndCustSms';
// export var sndCustomsms_preview = base_url + '/Sms/SmsCustSnd/previewExcel';
export var sndCustomsms_preview = base_url + '/Sms/SmsSnd/previewExcel';
export var sndcustomsms_upload = base_url + '/Sms/SmsSnd/upExcel';
export var sndcustomsms_rcy = base_url + '/Sms/SmsCustSnd/sndRcyCustSms';   //没有调用 edit by wcy 20230914

/* 2.33 短信发送-定时短信任务*/
export var sndrcysms_getlst = base_url + '/Sms/SmsRcySnd/getRcyTaskLst';
export var sndrcysms_getinfo = base_url + '/Sms/SmsRcySnd/getRcyTaskInfo';
export var sndrcysms_addinfo = base_url + '/Sms/SmsRcySnd/addRcyTask';
export var sndrcysms_delinfo = base_url + '/Sms/SmsRcySnd/updTaskStat';
export var sndrcysms_startorstop = base_url + '/Sms/SmsRcySnd/updTaskStat';
export var sndrcysms_addrcybat = base_url + '/Sms/SmsRcySnd/addRcyTask4Bat';

/* 2.34 短信发送-定时短信明细查询*/
export var sndcyclsms_getlst = base_url + '/Sms/SmsRcySnd/getCyclLst';
export var sndcyclsms_getinfo = base_url + '/Sms/SmsRcySnd/getCyclSmsInfo';
export var sndcyclsms_startorstop = base_url + '/Sms/SmsRcySnd/updSmsStat';
export var sndcyclsms_fileExists = base_url + '/Sms/FileUpload/fileExists';


/* 2.35 短信发送-批量短信任务*/
export var sndbatsms_getlst = base_url + '/Sms/SmsBatSnd/getBatLst';
export var sndbatsms_getinfo = base_url + '/Sms/SmsBatSnd/getBatInfo';
export var sndbatsms_addinfo = base_url + '/Sms/SmsBatSnd/addBatInfo';
export var sndbatsms_delinfo = base_url + '/Sms/SmsBatSnd/updBatStat';
export var sndbatsms_startorstop = base_url + '/Sms/SmsBatSnd/updBatStat';
export var sndbatsms_upload = base_url + '/Sms/SmsSnd/upExcel';
export var sndbatsms_updateinfo = base_url + '/Sms/SmsBatSnd/modBatInfo';
export var sndbatsms_sendnow = base_url + '/Sms/SmsBatSnd/sndNow';
export var sndbatsms_stopnow = base_url + '/Sms/SmsBatSnd/stopNow';

/* 2.36 短信发送-批量短信明细查询*/
export var qrybatsms_getlst = base_url + '/Sms/SmsBatSnd/getBatSmsLst';
export var qrybatsms_getinfo = base_url + '/Sms/SmsBatSnd/getBatSmsInfo';

/* 2.51 账务管理-客户日统计 */
// export var stsdailyquery_getlist = base_url + '/Sms/SmsTcp/callFunc'; //原先短信账号报表接口
export var stsdailyquery_getlist = base_url + '/Sms/StsData/qryStsCust';
export var stsdailydepenid_getlist = base_url + '/Sms/StsData/qryStsDept';
export var stsdailyquery_revlist = base_url + '/Sms/SmsTcp/callFunc';  // 计费返还 node by zhl on 2018/12/20
export var stsdailyquery_excel = base_url + '/Sms/StsData/exportCustSts';
export var stsdailyquery_getcustnosbyagent = base_url + '/Sms/Cust/getCustNosByAgent';
export var stssgndailyquery_getlist = base_url + '/Sms/Report/qrySignDaily';
export var stsmixdailyquery_getlist = base_url + '/Sms/SmsTcp/callFunc';  // 多维度统计 node by zhl on 2018/12/20
export var stsmixdailyquery_excel = base_url + '/Sms/SmsExport/exportMix';
export var stsdailyquery_erdssumlist = base_url + '/Sms/SmsTcp/callFunc';  // 状态报告失败统计 add by zhj 20190308
export var stsdailyquery_erdslist = base_url + '/Sms/SmsTcp/callFunc';  // 状态报告失败明细 add by zhj 20190308
export var stsdailyquery_lnchRdsAg = base_url + '/Sms/Cust/lnchRdsAg';   // 状态报告重推 add by zzw 20190322    //没有调用 add by wcy 20230914

/* 2.52 账务管理-短信账号余额查询 */
export var ruserprdt_getlist = base_url + '/Sms/Prdt/getRUserPrdtLst';
export var ruserprdt_getdefprdt = base_url + '/Sms/Cust/getCustInfo';
export var ruserprdt_setdefprdt = base_url + '/Sms/Cust/setDefPrdt';
export var ruserprdt_getshowtradelist = base_url + '/Sms/TradeJnl/getTradeLst';
export var ruserprdt_getuserwarninfo = base_url + '/Sms/UserWarn/getSetInfo';
export var ruserprdt_getshowtradeinfo = base_url + '/Sms/TradeJnl/getTradeDetail';
export var ruserprdt_adduserwarn = base_url + '/Sms/UserWarn/addWarnSet';
export var ruserprdt_updateuserwarn = base_url + '/Sms/UserWarn/updWarnSet';
export var ruserprdt_deluserwarn = base_url + '/Sms/UserWarn/delWarnSet';
export var ruserprdt_userwarnlist = base_url + '/Sms/UserWarn/getWarnJnlLst';   //没有调用 edit by wcy 20230914

/* 2.53 账务管理-通道日统计 */
export var stschnldailyquery_getlist = base_url + '/Sms/StsData/qryStsChnl';
export var stschnldailyquery_excel = base_url + '/Sms/StsData/exportChnlSts';
/* 2.53 账务管理-交易流水查询 */
export var acnttrxjnl_getlist = base_url + '/Sms/TradeJnl/getTradeLst';
export var acnttrxjnl_getinfo = base_url + '/Sms/TradeJnl/getTradeDetail';

/* 2.61 通道管理-接口模板 */
export var intfconf_getlist = base_url + '/Sms/Intf/getIntfConfLst';
export var intfconf_getinfo = base_url + '/Sms/Intf/getIntfConfInfo';
export var intfconf_delinfo = base_url + '/Sms/Intf/delIntfConf';
export var intfconf_addinfo = base_url + '/Sms/Intf/saveIntfConf';
export var intfconf_updateinfo = base_url + '/Sms/Intf/saveIntfConf';
export var intfconf_startorstop = base_url + '/Sms/Intf/updIntfConfStat';


/* 2.62 通道管理-通道管理 */
export var channel_getlist = base_url + '/Sms/Chnl/getChnlLst';
export var channel_delinfo = base_url + '/Sms/Chnl/delChnl';
export var channel_getinfo = base_url + '/Sms/Chnl/getChnlInfo';
export var channel_addinfo = base_url + '/Sms/Chnl/saveChnl';
export var channel_updateinfo = base_url + '/Sms/Chnl/saveChnl';
export var channel_savebakchannel = base_url + '/Sms/Chnl/saveRbak';
export var channel_getbakchannel = base_url + '/Sms/Chnl/getRbakLst';
export var channel_start = base_url + '/Sms/Chnl/startChnl';
export var channel_stop = base_url + '/Sms/Chnl/stopChnl';
export var channel_getfeeinfo = base_url + '/Sms/Chnl/getFeeInfo';
export var channel_updatefeeinfo = base_url + '/Sms/Chnl/saveFee';
export var channel_getqosinfo = base_url + '/Sms/Chnl/getQosInfo';
export var channel_updateqosinfo = base_url + '/Sms/Chnl/saveQos';
export var channel_getLnkLst = base_url + '/Sms/Chnl/getLnkLst';
export var channel_getSameNoLst = base_url + '/Sms/Chnl/getSameNoLst';
export var channel_initnode = base_url + '/Sms/Chnl/initNode';
export var channel_stopnode = base_url + '/Sms/Chnl/stopNode';
export var channel_qryChnlBal = base_url + '/Sms/Chnl/getChnlBal'; //接口可用余额 node by zhl on2019/1/15   //没有调用 edit by wcy 20230914
export var channel_sendTest = base_url + '/Sms/Test/testChnlSnd'; // 通道发送测试 add by zzw 20190326
export var channel_loadStream = base_url + '/Sms/Chnl/getLogJnlLst'; // 通道登陆流水 add by hxl 20190328
export var channel_getchnlbyalias=base_url + '/Sms/Chnl/getChnlByAlias'; // 通过通道别名获取通道列表 add by sys 20220715 //没有调用 edit by wcy 20230914
export var channel_getChnlFailResndInfo=base_url + '/Sms/Chnl/getChnlFailResndInfo'; //获取通道失败重发配置 add by wcy 20221208 //没有调用 edit by wcy 20230914
export var channel_updateChnlFailResndInfo=base_url + '/Sms/Chnl/updateChnlFailResndInfo';//修改通道失败重发配置 add by wcy 20221208 //没有调用 edit by wcy 20230914
export var channel_getRchnl=base_url + '/Sms/Chnl/getRChnl'; //状态失败重发接口 add by zhy 20230711
/* 2.63 通道管理-短信服务号信息 */
export var snoinfo_getlist = base_url + '/Sms/MoRoute/getLst';
export var snoinfo_getinfo = base_url + '/Sms/MoRoute/getDetail';
export var snoinfo_delinfo = base_url + '/Sms/MoRoute/updStat';
export var snoinfo_addinfo = base_url + '/Sms/MoRoute/save';
export var snoinfo_updateinfo = base_url + '/Sms/MoRoute/save';
export var snoinfo_startorstop = base_url + '/Sms/MoRoute/updStat';

/* 2.64 通道管理-签名扩展映射 */
export var signextmap_getlist = base_url + '/Sms/SignExt/getLst';
export var signextmap_getinfo = base_url + '/Sms/SignExt/getDetail';
export var signextmap_delinfo = base_url + '/Sms/SignExt/del';
export var signextmap_updateinfo = base_url + '/Sms/SignExt/save';
export var signextmap_addinfo = base_url + '/Sms/SignExt/save';
export var signextmap_startorstop = base_url + '/Sms/SignExt/onoff';

/* 2.65 通道管理-通道路由 */
export var rchnlroute_getlist = base_url + '/Sms/ChnlRoute/getLst';
export var rchnlroute_getinfo = base_url + '/Sms/ChnlRoute/getDetail';
export var rchnlroute_delinfo = base_url + '/Sms/ChnlRoute/updStat';
export var rchnlroute_addinfo = base_url + '/Sms/ChnlRoute/save';
export var rchnlroute_updateinfo = base_url + '/Sms/ChnlRoute/save';
export var rchnlroute_startorstop = base_url + '/Sms/ChnlRoute/updStat';

/* 2.66 通道管理-通道登录状态 */
export var showchnlaccount_getlist = base_url + '/Sms/SmsTcp/callFunc';

/* 2.54 账务管理-短信产品管理 */
export var products_getlist = base_url + '/Sms/Prdt/getPrdtLst';
export var products_getinfo = base_url + '/Sms/Prdt/getPrdtDetail';
export var products_delinfo = base_url + '/Sms/Prdt/delPrdt';
export var products_getmaxlength = base_url + '/Sms/SysPrm/getLst';
export var products_addandupdate = base_url + '/Sms/Prdt/savePrdt';

/* 2.55 账务管理-计费包管理 */
export var rfeepkg_getlist = base_url + '/Sms/FeePkg/getLst';
export var rfeepkg_getinfo = base_url + '/Sms/FeePkg/getDetail';
export var rfeepkg_delinfo = base_url + '/Sms/FeePkg/batDel';
export var rfeepkg_addandupdate = base_url + '/Sms/FeePkg/save';
export var rfeepkg_getfeecallist = base_url + '/Sms/Fee/getFeeCalLst';
export var rfeepkg_savefeecal = base_url + '/Sms/Fee/saveFeeCal';

export var rfpkgmap_getlist = base_url + '/Sms/FeePkg/getPkgMapLst';
export var rfpkgmap_delinfo = base_url + '/Sms/FeePkg/batDelPkgMap';
export var rfpkgmap_addandupdate = base_url + '/Sms/FeePkg/savePkgMap';
export var rfpkgmap_getinfo = base_url + '/Sms/FeePkg/getPkgMapInfo';

/* 2.56 账务管理-优惠管理 */
export var rprivinfo_getlist = base_url + '/Sms/Priv/getLst';
export var rprivinfo_getcallist = base_url + '/Sms/Priv/getPrivCalLst';
export var rprivinfo_delinfo = base_url + '/Sms/Priv/batDel';
export var rprivinfo_savecal = base_url + '/Sms/Priv/savePrivCal';
export var rprivinfo_addandupdate = base_url + '/Sms/Priv/save';
export var rprivinfo_getinfo = base_url + '/Sms/Priv/getDetail';

export var rprivmap_delinfo = base_url + '/Sms/Priv/batDelPrivMap';
export var rprivmap_getlist = base_url + '/Sms/Priv/getPrivMapLst';
export var rprivmap_addandupdate = base_url + '/Sms/Priv/savePrivMap';
export var rprivmap_getinfo = base_url + '/Sms/Priv/getPrivMapInfo';

/* 2.63 通道管理-通道组管理 */
export var channelgroup_getrchnlgrplist = base_url + '/Sms/ChnlGrp/getChnlGrpLst';
export var channelgroup_getmemberlist = base_url + "/Sms/ChnlGrp/getRChnlGrpLst";
export var channelgroup_savechnlgrp = base_url + "/Sms/ChnlGrp/saveChnlGrp";
export var channelgroup_getinfo = base_url + '/Sms/ChnlGrp/getChnlGrpInfo';
export var channelgroup_startorstop = base_url + '/Sms/ChnlGrp/updChnlGrpStat';
export var channelgroup_delinfo = base_url + '/Sms/ChnlGrp/delChnlGrp';
export var channelgroup_savemember = base_url + '/Sms/ChnlGrp/saveRChnlGrp';
export var channelgroup_getmemberinfo = base_url + '/Sms/ChnlGrp/getRChnlGrpInfo';
export var channelgroup_delmember = base_url + '/Sms/ChnlGrp/delRChnlGrp';
export var channelgroup_saveRChnl = base_url + '/Sms/Chnl/saveRChnl';


/* 2.71 短信账号管理-客户登录状态 */
export var showcustaccount_getlist = base_url + '/Sms/SmsTcp/callFunc';
export var userlgnquery_getlist = base_url + '/Sms/Cust/getCustLogJnl'; // add by zhj 20190220  //没有调用 add by wcy 20230914
export var userlgnsta_getlist = base_url + '/Sms/Cust/showAcctStat';

/* 2.71 短信账号管理-账号信息列表 */
export var agentuser_getlist = base_url + '/Sms/Cust/getCustLst';
export var agentuser_savepwd = base_url + '/Sms/Cust/reSetPwd';
export var agentuser_startorstop = base_url + '/Sms/Cust/updCustStat';
export var agentuser_createpwd = base_url + '/Sms/Cust/createPwd';
export var agentuser_saveipaddress = base_url + '/Sms/Cust/setIpLst4Cust';

/* 2.72 短信账号管理-账号通道路由测试 */
export var smschnlquery_search = base_url + '/Sms/SmsTcp/callFunc';

/* 2.72 短信账号管理-短信账号管理 */
export var user_getlist = base_url + '/Sms/Cust/getCustLst';
export var user_startorstop = base_url + '/Sms/Cust/updCustStat';
export var user_getinfo = base_url + '/Sms/Cust/getCustInfo';
export var user_delinfo = base_url + '/Sms/Cust/delCust';
export var user_saveinfo = base_url + '/Sms/Cust/saveCust';
export var user_createpwd = base_url + '/Sms/Cust/createPwd';
export var user_chkextrano = base_url + '/Sms/Cust/chkExtraNo';
export var user_getnodelist = base_url + '/Sms/Node/getNodeList';
export var user_adjustsmscount = base_url + '/Sms/SmsTcp/callFunc';
export var user_getvalidfpkg = base_url + '/Sms/SmsTcp/callFunc';
export var user_getprivinfo = base_url + '/Sms/SmsTcp/callFunc';
export var user_getsmscount = base_url + '/Sms/SmsTcp/callFunc';
export var user_savebuyprdt = base_url + '/Pay/Purch/buySmsCnt';
export var user_saveretry = base_url + '/Sms/Cust/saveRetry';// 保存失败重发配置 add by sys 20200414 //没有调用 add by wcy 20230914
export var user_getretryinfo = base_url + '/Sms/Cust/getRetryInfo';// 获取失败重发配置 add by sys 20200414 //没有调用 add by wcy 20230914
export var user_getreportinfo = base_url + '/Sms/Cust/getCnvrInfo';// 获取状态报告转换配置 add by sys 20200417 //没有调用 add by wcy 20230914
export var user_savereport = base_url + '/Sms/Cust/saveCnvr';//保存状态报告转换配置 add by sys 20200417 //没有调用 add by wcy 20230914
export var user_saveNdsRpt = base_url + '/Sms/Cust/saveNdsRpt';//保存状态不推送配置 add by sys 20200417 //没有调用 add by wcy 20230914
export var user_getNdsRptinfo = base_url + '/Sms/Cust/getNdsRptInfo';//获取状态不推送配置 add by czd 2020/8/17 //没有调用 add by wcy 20230914
export var user_saveFtp = base_url + '/Sms/Cust/saveFtp'; // 更新ftp信息配置 add by sys 20210519 //没有调用 add by wcy 20230914
export var user_getFtpInfo = base_url + '/Sms/Cust/getFtpInfo'; // 获取ftp信息详情 add by sys 20210519 //没有调用 add by wcy 20230914
export var user_adjustallsmscount = base_url + '/Sms/Cust/addAllPrdt'; // 账号添加所有产品 add by syb 2023/6/30


export var feepkg_getlist = base_url + '/Sms/FeePkg/getLst';
export var rfeecal_getlist = base_url + '/Sms/Fee/getFeeCalLst';


/* 2.71 基础配置-系统状态 */
export var sysinfo_getlist = base_url + '/Sms/SysInfo/getLst';
export var sysinfo_getinfo = base_url + '/Sms/SysInfo/getDetail';
export var sysinfo_delinfo = base_url + '/Sms/SysInfo/batDel';
export var sysinfo_addinfo = base_url + '/Sms/SysInfo/save';
export var sysinfo_updateinfo = base_url + '/Sms/SysInfo/save';

/* 2.72 基础配置-敏感词管理 */
export var bkeyword_getlist = base_url + '/Sms/KeyWord/getLst';
export var bkeyword_getinfo = base_url + '/Sms/KeyWord/getDetail';
export var bkeyword_delinfo = base_url + '/Sms/KeyWord/updStat';
export var bkeyword_addinfo = base_url + '/Sms/KeyWord/save';
export var bkeyword_updateinfo = base_url + '/Sms/KeyWord/save';
export var bkeyword_startorstop = base_url + '/Sms/KeyWord/updStat';
export var bKwTag_getLst = base_url + '/Sms/KwTag/getLst'; // 敏感词分组标签列表 add by hxl 20190823
export var bKwTag_addinfo = base_url + '/Sms/KwTag/save'; // 新增敏感词分组标签 add by hxl 20190823
export var bKwTag_updateinfo = base_url + '/Sms/KwTag/save'; // 更新敏感词分组标签 add by hxl 20190823
export var bKwTag_getinfo = base_url + '/Sms/KwTag/getDetail'; // 敏感词分组标签详情 add by hxl 20190823
export var bKwTag_startorstop = base_url + '/Sms/KwTag/updStat'; // 停用/启用 add by hxl 20190823
export var bKwTag_del = base_url + '/Sms/KwTag/del'; // 停用/启用 add by hxl 20190823

/* 2.72 基础配置-扣量规则管理 */
export var scrbrules_getlist = base_url + '/Sms/ScrbRules/getLst';
export var scrbrules_getinfo = base_url + '/Sms/ScrbRules/getDetail';
export var scrbrules_delinfo = base_url + '/Sms/ScrbRules/updStat';
export var scrbrules_addinfo = base_url + '/Sms/ScrbRules/save';
export var scrbrules_updateinfo = base_url + '/Sms/ScrbRules/save';
export var scrbrules_startorstop = base_url + '/Sms/ScrbRules/updStat';

/* 2.73 基础配置-归属地管理 */
export var phonearea_getlist = base_url + '/Sms/PhoneArea/getLst';
export var phonearea_getinfo = base_url + '/Sms/PhoneArea/getDetail';
export var phonearea_delinfo = base_url + '/Sms/PhoneArea/batDel';
export var phonearea_addinfo = base_url + '/Sms/PhoneArea/save';
export var phonearea_updateinfo = base_url + '/Sms/PhoneArea/save';
export var phonearea_startorstop = base_url + '/Sms/PhoneArea/updStat';

/* 2.74 基础配置-行业定义 */
export var indy_getlist = base_url + '/Sms/Indy/getLst';
export var indy_getinfo = base_url + '/Sms/Indy/getDetail';
export var indy_delinfo = base_url + '/Sms/Indy/batDel';
export var indy_addinfo = base_url + '/Sms/Indy/save';
export var indy_updateinfo = base_url + '/Sms/Indy/save';
export var indy_startorstop = base_url + '/Sms/Indy/updStat';

/* 2.75 基础配置-系统运行参数设置 */
export var sysconfig_getlist = base_url + '/Sms/SysPrm/getLst';
export var sysconfig_getinfo = base_url + '/Sms/SysPrm/getDetail';
export var sysconfig_delinfo = base_url + '/Sms/SysPrm/batDel';
export var sysconfig_saveinfo = base_url + '/Sms/SysPrm/save';

/* 2.76 基础配置-手机号码归属地 */
export var phoneset_getlist = base_url + '/Sms/PhoneSet/getLst';
export var phoneset_getinfo = base_url + '/Sms/PhoneSet/getDetail';
export var phoneset_delinfo = base_url + '/Sms/PhoneSet/updStat';
export var phoneset_addinfo = base_url + '/Sms/PhoneSet/save';
export var phoneset_updateinfo = base_url + '/Sms/PhoneSet/save';
export var phoneset_startorstop = base_url + '/Sms/PhoneSet/updStat';

/* 2.761 基础配置-运营商归属地 add by hxl 20191206 */
export var phonectgy_getlist = base_url + '/Sms/PhoneCtgy/getLst';
export var phonectgy_getinfo = base_url + '/Sms/PhoneCtgy/getDetail';
export var phonectgy_delinfo = base_url + '/Sms/PhoneCtgy/del';
export var phonectgy_addinfo = base_url + '/Sms/PhoneCtgy/save';
export var phonectgy_updateinfo = base_url + '/Sms/PhoneCtgy/save';



/* 2.77 基础配置-权限组管理 */
export var powertree_getgrouplist = base_url + '/Grant/getgrantgplist';
export var powertree_getmenupower = base_url + '/Grant/getallfunclist';
export var powertree_getgrantgpinfo = base_url + '/Grant/getgrantgpinfo';
export var powertree_savepower = base_url + '/Grant/setgrant4gp';
export var powertree_savegrantgroup = base_url + '/Grant/addgrantgp';
export var powertree_deletegrantgroup = base_url + '/Grant/delgrantgp';
export var powertree_savefunc = base_url + '/Grant/addfunc';
export var powertree_delfunc = base_url + '/Grant/delfunc';
export var powertree_getfuncinfo = base_url + '/Grant/getfunc';
export var powertree_saveeditfunc = base_url + '/Grant/updfunc';

/* 2.78 基础配置-状态报告管理 add by hxl 20191213 */
export var stat_getlist = base_url + '/Sms/Stat/getLst';
export var stat_getinfo = base_url + '/Sms/Stat/getDetail';
export var stat_delinfo = base_url + '/Sms/Stat/batDel';
export var stat_save = base_url + '/Sms/Stat/save';

/*接口批量短信-用于查询不在时间段内提交的短信 add by sz 20210909*/
export var batsms_getlst = base_url + '/Sms/IntfSms/getBatLst';

/* 携号转网 add by czd 2020/5/7 */
export var phtrs_getlst = base_url + '/Sms/Phtrs/getLst';
export var phtrs_getDetail = base_url + '/Sms/Phtrs/getDetail';
export var phtrs_save = base_url + '/Sms/Phtrs/save'; // 新增或修改
export var phtrs_del = base_url + '/Sms/Phtrs/del';
export var phtrs_checkProvice = base_url + '/Sms/PhoneArea/getDetail'; // 验证号码省份
export var phtrs_import_excel = base_url + '/Sms/Phtrs/import';      // excel文件导入 add by zzw 20190515
export var phtrs_import_csv = base_url + '/Sms/Phtrs/importcsv';     // csv文件导入 add by zzw 20190515


/* 3.1 结算中心-消费记录 */
export var agentbalancechange_getlist = base_url + '/Pay/TransJnl/getJnlLst';

/* 3.2 结算中心- 支付宝账号列表*/
export var aliPay_getlist = base_url + '/Pay/PayChnl/getLst';
export var aliPay_getinfo = base_url + '/Pay/PayChnl/getDetail';
export var aliPay_addinfo = base_url + '/Pay/PayChnl/save';
export var aliPay_updateinfo = base_url + '/Pay/PayChnl/save';
export var aliPay_delinfo = base_url + '/Pay/PayChnl/batDel';

/* 3.3 结算中心- 银行卡号列表*/
export var bankacct_getlist = base_url + '/Pay/BankCard/getLst';
export var bankacct_getinfo = base_url + '/Pay/BankCard/getDetail';
export var bankacct_addinfo = base_url + '/Pay/BankCard/save';
export var bankacct_updateinfo = base_url + '/Pay/BankCard/save';
export var bankacct_delinfo = base_url + '/Pay/BankCard/batDel';

/* 3.4 结算中心- 账户充值*/
export var agentpayment_getlist = base_url + '/Pay/chrg/getPayJnlLst';
export var bankacct_getlist4par = base_url + '/Pay/BankCard/getPBankCardLst';

export var aliPay_getlist4par = base_url + '/Pay/PayChnl/getPPayChnlLst';
export var agentpayment_getinfo = base_url + '/Pay/chrg/getPayJnlInfo';
export var chargeoffline = base_url + '/Pay/chrg/chrgOffline';
export var checkoffline = base_url + '/Pay/chrg/chkOffline';
export var charge4alipay = base_url + '/Pay/chrg/chrg4Zfb';
export var img_upload = base_url + '/Sms/FileUpload/upImg';

/* 3.4 结算中心- 客户账户列表*/
export var acctlist_getlist = base_url + '/Pay/Acct/getAcctList';

/* 4.1 话费管理-交易流水*/
export var chargejnl_getlist = base_url + '/CallPmt/MChrgJnl/getMChrgJnlLst';
export var chargejnl_getinfo = base_url + '/CallPmt/MChrgJnl/getMChrgInfo';
export var chargejnl_crrctsts = base_url + '/CallPmt/MChrgJnl/crrctUnkSts';
export var chargejnl_redsptch = base_url + '/CallPmt/MChrgJnl/redsptchSts';

/* 4.2 话费管理-业务类型管理 */
export var mbuss_getlist = base_url + '/CallPmt/MBuss/getLst';
export var mbuss_delinfo = base_url + '/CallPmt/MBuss/updStat';
export var mbuss_getinfo = base_url + '/CallPmt/MBuss/getDetail';
export var mbuss_saveinfo = base_url + '/CallPmt/MBuss/save';
export var mbuss_startorstop = base_url + '/CallPmt/MBuss/updStat';   //启用停用

/* 4.2 话费管理-渠道管理 */
export var mchannel_getlist = base_url + '/CallPmt/MChnl/getLst';
export var mchannel_delinfo = base_url + '/CallPmt/MChnl/updStat';
export var mchannel_getinfo = base_url + '/CallPmt/MChnl/getDetail';
export var mchannel_saveinfo = base_url + '/CallPmt/MChnl/save';
export var mchannel_startorstop = base_url + '/CallPmt/MChnl/updStat';       //启用停用
export var mchannel_modichnlbal = base_url + '/CallPmt/MChnl/saveChnlBal';   //调整渠道余额

/* 4.3 话费管理-产品管理 */
export var mprdt_getlist = base_url + '/CallPmt/MPrdt/getLst';
export var mprdt_delinfo = base_url + '/CallPmt/MPrdt/updStat';
export var mprdt_getinfo = base_url + '/CallPmt/MPrdt/getDetail';
export var mprdt_saveinfo = base_url + '/CallPmt/MPrdt/save';
export var mprdt_startorstop = base_url + '/CallPmt/MPrdt/updStat';   //启用停用

/* 4.3 话费管理-渠道路由 */
export var chnlroutemap_getlist = base_url + '/CallPmt/RChnlRouteMap/getLst';
export var chnlroutemap_delinfo = base_url + '/CallPmt/RChnlRouteMap/updStat';
export var chnlroutemap_getinfo = base_url + '/CallPmt/RChnlRouteMap/getDetail';
export var chnlroutemap_saveinfo = base_url + '/CallPmt/RChnlRouteMap/save';
export var chnlroutemap_startorstop = base_url + '/CallPmt/RChnlRouteMap/updStat';   //启用停用

/* 4.4 话费管理-交易优惠 */
export var prdtpricemap_getlist = base_url + '/CallPmt/RPrdtPriceMap/getLst';
export var prdtpricemap_delinfo = base_url + '/CallPmt/RPrdtPriceMap/updStat';
export var prdtpricemap_getinfo = base_url + '/CallPmt/RPrdtPriceMap/getDetail';
export var prdtpricemap_saveinfo = base_url + '/CallPmt/RPrdtPriceMap/save';
export var prdtpricemap_startorstop = base_url + '/CallPmt/RPrdtPriceMap/updStat';   //启用停用

/* 4.5 话费管理-渠道业务权限 */
export var mchannelbuss_getlist = base_url + '/CallPmt/RPChnlBuss/getLst';
export var mchannelbuss_delinfo = base_url + '/CallPmt/RPChnlBuss/del';
export var mchannelbuss_getinfo = base_url + '/CallPmt/RPChnlBuss/getDetail';
export var mchannelbuss_addinfo = base_url + '/CallPmt/RPChnlBuss/add';
export var mchannelbuss_updateinfo = base_url + '/CallPmt/RPChnlBuss/save';
export var mchannelbuss_startorstop = base_url + '/CallPmt/RPChnlBuss/updStat';   //启用停用

/* 4.6 话费管理-企业业务关系 */
export var renptbuss_getlist = base_url + '/CallPmt/REnptBuss/getLst';
export var renptbuss_getinfo = base_url + '/CallPmt/REnptBuss/getDetail';
export var renptbuss_saveinfo = base_url + '/CallPmt/REnptBuss/save';
export var renptbuss_delinfo = base_url + '/CallPmt/REnptBuss/del';

/* 4.7 话费管理-折扣管理 */
export var rprice_getlist = base_url + '/CallPmt/RPrice/getLst';
export var rprice_getfeecallist = base_url + '/CallPmt/RPrice/getPriceCalLst';
export var rprice_delinfo = base_url + '/Sms/Priv/batDel';
export var rprice_savefeecal = base_url + '/CallPmt/RPrice/savePriceCal';
export var rprice_addandupdate = base_url + '/CallPmt/RPrice/save';
export var rprice_getinfo = base_url + '/CallPmt/RPrice/getDetail';

/* 5.1 语音验证码-交易流水*/
export var vocsmsjnl_getlist = base_url + '/VocSms/VocSmsJnl/getVocSmsJnlLst';
export var vocsmsjnl_getinfo = base_url + '/VocSms/VocSmsJnl/getVocSmsJnlInfo';
/* 5.2 彩信业务流水*/
export var mmsjnl_getlist = base_url + '/CallPmt/MmsJnl/getMmsJnlLst';
export var mmsjnl_getinfo = base_url + '/CallPmt/MmsJnl/getMmsJnlInfo';
/*5.3 流量充值流水*/
export var flwjnl_getlist = base_url + '/CallPmt/FlwJnl/getLst';
export var flwjnl_getinfo = base_url + '/CallPmt/FlwJnl/getInfo';
/*5.41 优化管理-优化配置 add by hxl 20191030 */
export var ropt_getlist = base_url + '/Sms/Ropt/getLst';
export var ropt_getdetail = base_url + '/Sms/Ropt/getDetail';
export var ropt_save = base_url + '/Sms/Ropt/save';
export var ropt_updstat = base_url + '/Sms/Ropt/updStat';
/*5.42 优化管理-优化清单 add by hxl 20191030 */
export var asmsoptm_getlist = base_url + '/Sms/SmsTcp/callFunc';
export var asmsoptm_getinfo = base_url + '/Sms/SmsTcp/callFunc';
export var asmsoptm_reflashinfo = base_url + '/Sms/SmsTcp/callFunc';
export var asmsoptm_delinfo = base_url + '/Sms/SmsTcp/callFunc';
export var asmsoptm_checkinfo = base_url + '/Sms/SmsTcp/callFunc';
export var phdead_checkProvice = base_url + '/Sms/PhoneArea/getDetail'; // 验证号码省份
export var asmsoptm_getoptmJnl = base_url + '/Sms/SmsTcp/callFunc';
/*5.43 空号库 */
export var phdead_save = base_url + '/Sms/PhDead/save'; // 新增或修改
export var phdead_getlst = base_url + '/Sms/PhDead/getLst';
export var phdead_updStat = base_url + '/Sms/PhDead/updStat';
export var phdead_getDetail = base_url + '/Sms/PhDead/getDetail';
/* 5.44 测试号库 */
export var phtest_save = base_url + '/Sms/PhTest/save'; // 新增或修改
export var phtest_getlst = base_url + '/Sms/PhTest/getLst';
export var phtest_updStat = base_url + '/Sms/PhTest/updStat';
export var phtest_getDetail = base_url + '/Sms/PhTest/getDetail';
/* 5.45 探针号库 */
export var phprobe_save = base_url + '/Sms/PhProbe/save'; // 新增或修改
export var phprobe_getlst = base_url + '/Sms/PhProbe/getLst';
export var phprobe_updStat = base_url + '/Sms/PhProbe/updStat';
export var phprobe_getDetail = base_url + '/Sms/PhProbe/getDetail';
/* 5.46 优化号码库 */
export var PhOptm_save = base_url + '/Sms/PhOptm/save'; // 新增或修改
export var PhOptm_getlst = base_url + '/Sms/PhOptm/getLst';
export var PhOptm_updStat = base_url + '/Sms/PhOptm/updStat';
export var PhOptm_getDetail = base_url + '/Sms/PhOptm/getDetail';
/* 5.47 待定测试号码库 add by hxl 20191121 */
export var PhCllting_getlst = base_url + '/Sms/PhCllting/getLst';
export var PhCllting_getDetail = base_url + '/Sms/PhCllting/getDetail';
export var PhCllting_updStat = base_url + '/Sms/PhCllting/updStat';
export var PhCllting_savetest = base_url + '/Sms/PhCllting/saveTest';
/* 5.47 热库 add by hxl 20191205 */
export var PhHot_getlst = base_url + '/Sms/PhHot/getLst';
export var PhHot_getDetail = base_url + '/Sms/PhHot/getDetail';
export var PhHot_updStat = base_url + '/Sms/PhHot/updStat';

/* 5.51 短信账号-上行代码管理 add by hxl 20191122 */
export var mocd_getlist = base_url + '/Sms/Mocd/getLst';
export var mocd_getinfo = base_url + '/Sms/Mocd/getDetail';
export var mocd_delinfo = base_url + '/Sms/Mocd/del';
export var mocd_save = base_url + '/Sms/Mocd/save';
export var mocd_startorstop = base_url + '/Sms/Mocd/updStat';

export var account_isneedcode = base_url + '/Users/isNeedCode';    // 短信验证码显示 add by sz 20210928
export var account_sndlogincode = base_url + '/Users/sndLoginCode';// 获取短信验证码 add by sz 20210928
export var account_checkCode = base_url + '/Users/checkVerifyCode';// 验证短信验证码 add by sz 20210930

export var account_menuList = base_url + '/Users/getUserMenuList'; // 获取登录用户的菜单列表 add by sz 20211103
export var account_menugrpList = base_url + '/Users/getMenuGpList'; //获取权限组列表 add by sz 20211104
export var account_menugrpInfo = base_url + '/Users/getMenuGpInfo'; //获取权限组列表 add by wcy 20230825
export var account_menu4group = base_url + '/Users/getMenuLst4Gp'; //获取角色对应的菜单列表 add by sz 20211105
export var account_setMenu4gp = base_url + '/Users/setMenu4gp'; //设置菜单权限组的权限 add by sz 20211105
export var account_allMenuList = base_url + '/Users/getAllMenuList'; // 获取全部菜单列表 add by sz 20211105
export var account_getMenuDetail = base_url + '/Users/getMenuDetail'; // 获取全部菜单列表 add by sz 20211105
export var account_addMenu = base_url + '/Users/addMenu'; // 添加菜单权限 add by sz 20211109
export var account_updateMenu = base_url + '/Users/updateMenu'; // 更新菜单权限 add by sz 20211109
export var account_delMenu = base_url + '/Users/delMenu'; // 删除菜单权限 add by sz 20211109
export var account_addMenuGp = base_url + '/Users/addMenuGp'; // 添加菜单权限组 add by sz 20211109
export var account_updateMenuGp = base_url + '/Users/updateMenuGp'; // 修改菜单权限组 add by sz 20211109
export var account_updMenuGpStat = base_url + '/Users/updMenuGpStat'; // 修改菜单权限组 add by sz 20211109
export var account_delMenuGp = base_url + '/Users/delMenuGp';// 删除菜单权限组 add by sz 20211119
export var powertree_updateFunc = base_url + '/Grant/updateFunc';//更新功能权限信息(新平台) add by sz 20211110
export var common_getVersionList = base_url + '/Grant/getVersionList';//获取版本信息列表 add by sz 20211206
export var common_addVersion = base_url + '/Grant/addVersion';//增加版本信息 add by sz 20211207
export var common_updVersion = base_url + '/Grant/updVersion';//修改版本信息 add by sz 20211207
export var common_delVersion = base_url + '/Grant/delVersion';//删除版本信息 add by sz 20211207
export var common_getVersionDetail = base_url + '/Grant/getVersionDetail'; //获取版本详情 add by wcy 20221002

export var monitoring_getSmsQueue = base_url + '/Sms/Node/getSmsQueue'; //监控平台 获取短信队列 add by sz 20211111
export var monitoring_getCustSmtByInterval = base_url + '/Sms/DataSts/getCustSmtByInterval'; //监控平台 分时曲线 获取客户提交图表 add by lyb 20211115
export var monitoring_getCustSmtByTime = base_url + '/Sms/DataSts/getCustSmtByTime'; //监控平台 分时曲线 获取客户提交表格 add by lyb 20211115
export var monitoring_getChnlSndByInterval = base_url + '/Sms/DataSts/getChnlSndByInterval'; //监控平台 分时曲线 获取通道发送图表 add by lyb 20211115
export var monitoring_getChnlSndByTime = base_url + '/Sms/DataSts/getChnlSndByTime'; //监控平台 分时曲线 获取通道发送表格 add by lyb 20211115
export var monitoring_getChnlRptByTInterval = base_url + '/Sms/DataSts/getChnlRptByTInterval'; //监控平台 分时曲线 获取状态返回图表 add by lyb 20211115
export var monitoring_getChnlRptByTime = base_url + '/Sms/DataSts/getChnlRptByTime'; //监控平台 分时曲线 获取状态返回表格 add by lyb 20211115
export var monitoring_getCustRdsByInterval = base_url + '/Sms/DataSts/getCustRdsByInterval'; //监控平台 分时曲线 获取状态推送图表 add by lyb 20211115
export var monitoring_getCustRdsByTime = base_url + '/Sms/DataSts/getCustRdsByTime'; //监控平台 分时曲线 获取状态推送表格 add by lyb 20211115

export var monitoring_sumRTimeCustSmt = base_url + '/Sms/DataSts/sumRTimeCustSmt'; //监控平台 实时汇总 客户提交表格 add by lyb 20211116
export var monitoring_sumRTimeChnlSnd = base_url + '/Sms/DataSts/sumRTimeChnlSnd'; //监控平台 实时汇总 通道发送表格 add by lyb 20211116
export var monitoring_sumRTimeChnlRpt = base_url + '/Sms/DataSts/sumRTimeChnlRpt'; //监控平台 实时汇总 状态返回表格 add by lyb 20211116
export var monitoring_sumRTimeCustRds = base_url + '/Sms/DataSts/sumRTimeCustRds'; //监控平台 实时汇总 状态推送表格 add by lyb 20211116
export var monitoring_sumRTimeCustAsync = base_url + '/Sms/DataSts/sumRTimeCustAsync'; //监控平台 实时汇总 客户计费表格 add by wcy 20230813

export var monitoring_getNodesInfo = base_url + '/Sms/Node/getNodesInfo'; //监控平台 应用节点 获取节点信息 add by lyb 20211117
export var monitoring_getNodeMemList = base_url + '/Sms/Node/getNodeMemList'; //监控平台 应用节点 获取节点数据更新流水 add by lyb 20211117
export var monitoring_reload = base_url + '/Sms/Node/Reload'; //监控平台 应用节点 reload add by lyb 20211117

export var monitoring_getChnlSndByDay = base_url + '/Sms/DataSts/getChnlSndByDay'; //监控平台 分时对比 获取通道编号 add by lyb 20211118
export var monitoring_GetChnlRptByDay = base_url + '/Sms/DataSts/getChnlRptByDay'; //监控平台 分时对比 获取间隔时间 add by lyb 20211118
export var monitoring_getCustAsyncByDay = base_url + '/Sms/DataSts/getCustAsyncByDay'; //监控平台 分时对比 获取客户编号 add by lyb 20211123
export var monitoring_getCustRdsByDay = base_url + '/Sms/DataSts/getCustRdsByDay'; //监控平台 分时对比 获取间隔时间 add by lyb 20211123
export var monitoring_getCustAsyncByTime = base_url + '/Sms/DataSts/getCustAsyncByTime'; //监控平台 分时对比 获取客户图标点击路由分发数据 add by lyb 20211202

export var monitoring_getWarnJnl = base_url + '/Sms/EWarn/getWarnJnl'; //监控平台 通道预警流水 获取间隔时间 add by lyb 20211119
export var monitoring_getdoread = base_url + '/Sms/EWarn/doread'; //监控平台 通道预警流水 忽略 add by lyb 20211119
export var monitoring_delCustRptList = base_url + '/Sms/Node/delCustRptList'; //监控平台 内存队列 清除队列 add by lyb 20211227
export var monitoring_delListAndChgConf = base_url + '/Sms/Node/delCustRptList'; //监控平台 内存队列 清除队列 add by lyb 20211227
export var monitoring_getLogLst = base_url + '/Sms/Chnl/getLogJnlLst'; //监控平台 通道登录登出流水 add by wcy 20230814

export var agent_getPayJnlLst = base_url + '/Pay/chrg/getPayJnlLst'; //短信平台 客户充值流水 获取表格数据 add by lyb 20211214
export var account_crtCaptcha = base_url + '/Users/crtCaptcha'; // 获取图形验证码 add by sys 20220412

export var EntpNo_gettotal = base_url + '/Entp/getCurEntpNo'; //获取总机构
export var EntpNo_getlst= base_url + '/Entp/getChildEntpNoLst'; //获取子机构

// 其他管理 add by zhy 20230711
export var rvaldtime_getlist = base_url + '/Sms/RValdTime/getLst'; //获取夜间禁发列表 add by zhy 20230711
export var rvaldtime_updstat = base_url + '/Sms/RValdTime/updStat'; //获取夜间禁发删除 add by zhy 20230711
export var rvaldtime_getdetail = base_url + '/Sms/RValdTime/getDetail'; //获取夜间禁发详情 add by zhy 20230711
export var rvaldtime_save = base_url + '/Sms/RValdTime/save';
export var motd_Del= base_url + '/Sms/Motd/del';

//退订代码
export var Motd_getlst = base_url + '/Sms/Motd/getLst'; //获取列表 add by zhy 20230720
export var Motd_updStat = base_url + '/Sms/Motd/updStat'; //改变状态 add by zhy 20230720
export var Motd_save = base_url + '/Sms/Motd/save'; //保存 add by zhy 20230720
export var Motd_getDetail = base_url + '/Sms/Motd/getDetail'; //获取详情 add by zhy 20230720


//业务渠道 add by zhy 20230719
export var Busscode_getlst = base_url + '/Sms/BussCode/getLst'; // 获取业务渠道管理列表 add by zhy 20230719
export var Busscode_save = base_url + '/Sms/BussCode/save';// 业务渠道类型新增/修改 add by zhy 20230719
export var Busscode_batDel = base_url + '/Sms/BussCode/batDel';// 删除业务渠道 支持批量 add by zhy 20230719
export var Busscode_getDetail = base_url + '/Sms/BussCode/getDetail';// 获取业务渠道详细信息 add by zhy 20230719
export var Busscode_updStat = base_url + '/Sms/BussCode/updStat';// 更新状态 支持单条 add by zhy 20230719
export var InChnl_save = base_url + '/Sms/InChnl/save';// 渠道保存 add by zhy 20230719
export var InChnl_detail = base_url + '/Sms/InChnl/getDetail';// 渠道保存 add by zhy 20230719
export var InChnl_delect = base_url + '/Sms/InChnl/batDel';// 渠道删除 add by zhy 20230719
export var InChnl_updStat = base_url + '/Sms/InChnl/updStat';// 渠道更新状态 add by zhy 20230719

// 三要素管理 add by zhy 20230725
export var CheckApi_getlst = base_url + '/Tev/CheckApi/getTriLst'; // 获取三要素验证列表 add by zhy 20230719
export var CheckApi_addinfo = base_url + '/Tev/CheckApi/checkTri'; // 新增三要素 add by zhy 20230719
export var CheckApi_checkMobile2nd = base_url + '/Tev/CheckApi/checkMobile2nd'; // 二次卡验证 add by zhy 20230719
export var CheckApi_checkMobileStat = base_url + '/Tev/CheckApi/checkMobileStat'; // 号码状态验证 add by zhy 20230719
export var checkTri_savefile = base_url + '/Tev/FileUpload/addTriInfo'; // 三要素批量文件保存 add by zhy 20230719
export var CheckApi_upload = base_url + '/Tev/FileUpload/upExcel'; // 三要素上传 add by zhy 20230719
export var checkTri_getdetail = base_url + '/Tev/CheckApi/getTriInfo'; // 获取三要素单条信息 add by zhy 20230719
export var checktrijnl_query = base_url + '/Tev/CheckJnl/checkTriJnl'; // 三要素流水查询 add by zhy 20230719
export var checkMobileStatJnl_query = base_url + '/Tev/CheckJnl/checkMobileStatJnl'; // 手机号流水查询
export var checkMobile2ndJnl_query = base_url + '/Tev/CheckJnl/checkMobile2ndJnl'; // 二次卡流水查询
export var CheckgetCheckSts= base_url + '/Tev/CheckSts/getCheckSts'; // 二次卡流水查询
export var exportCheckSts_query = base_url +'/Tev/CheckSts/exportCheckSts' //计费报表导出

export var user_adjustallcustallsmscount = base_url + '/Sms/Cust/addAllCustAllPrdt'; // 指定账号添加指定产品 add by fqf 20201223

/* 流水记录 add by syb 20210708 */
export var dataimp_getlist=base_url+'/Sms/DataImp/getLst';
export var dataimp_getdetail=base_url+'/Sms/DataImp/getDetail';
export var dataimp_import=base_url+'/Sms/DataImp/import';


// 签约管理 add by wcy 20230811
export var signquery_query = base_url + '/Sms/SignQuery/query';
export var signstsdaily_getlist = base_url + '/Sms/GznxSignSts/getLst';
export var signstsdaily_excel = base_url + '/Sms/GznxSignSts/exportGznxSignSts';
export var sign_stat = base_url + '/Sms/SignQuery/getSignStat';
export var cancel_bat = base_url + '/Sms/SignQuery/batCancel';
