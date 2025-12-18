<template>
  <div>
    <el-dialog title="循环短信详情"
               :visible="visible"
               @close="close"
               :close-on-click-modal="false"
               top="5vh">
      <el-form ref="formModel"
               v-loading="sndbatloading"
               :model="formModel">
        <el-row :gutter="20">
          <!-- <el-col :span="12">
            <el-form-item label="发送账号"
                          label-width="100px">
              <el-select class="selector"
                         clearable
                         filterable
                         placeholder="请选择"
                         :disabled="formModel.type == 'readOnly'"
                         remote
                         v-model="formModel.custno">
                <el-option v-for="item in customerListOptions"
                           :key="item.custno"
                           :label="`${item.custno} + ${item.custname}`"
                           :value="item.custno">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <el-form-item label="发送机构"
                          label-width="100px">
              <el-select class="selector"
                         clearable
                         filterable
                         placeholder="请选择"
                         :disabled="formModel.type == 'readOnly'"
                         remote
                         size="small"
                         style="width: 80%;"
                         v-model="formModel.branch">
                <el-option v-for="item in customerListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="短信产品"
                          label-width="100px"
                          prop="prdtid">
              <el-select clearable
                         disabled
                         filterable
                         size="small"
                         placeholder="请选择"
                         v-model="formModel.prdtid">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in prdtTypeOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="循环周期"
                          label-width="100px"
                          prop="frcyl">
              <el-radio-group v-model="formModel.frcyl">
                <el-radio label="Y"
                          :disabled="formModel.type == 'readOnly'">年</el-radio>
                <el-radio label="M"
                          :disabled="formModel.type == 'readOnly'">月</el-radio>
                <el-radio label="N"
                          :disabled="formModel.type == 'readOnly'">月末</el-radio>
                <el-radio label="W"
                          :disabled="formModel.type == 'readOnly'">周</el-radio>
                <el-radio label="D"
                          :disabled="formModel.type == 'readOnly'">天</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="5">
            <el-form-item class="col-md-2 col-sm-2 col-xs-12"
                          label="月"
                          label-width="50px"
                          v-if="formModel.frcyl=='Y'">
              <el-input-number :max="12"
                               :min="1"
                               :disabled="formModel.type == 'readOnly'"
                               size="small"
                               v-model="formModel.wkmon">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item class="col-md-2 col-sm-2 col-xs-12"
                          label="日"
                          label-width="50px"
                          v-if="formModel.frcyl=='Y'||formModel.frcyl=='M'">
              <el-input-number :max="31"
                               :min="1"
                               :disabled="formModel.type == 'readOnly'"
                               size="small"
                               v-model="formModel.wkday">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item class="col-md-2 col-sm-2 col-xs-12"
                          label="周"
                          label-width="50px"
                          v-if="formModel.frcyl=='W'">
              <el-select clearable
                         filterable
                         placeholder="请选择"
                         :disabled="formModel.type == 'readOnly'"
                         style="width:100%"
                         v-model="formModel.wkday">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in wekdayOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item class="col-md-2 col-sm-2 col-xs-12"
                          label="时"
                          label-width="50px">
              <el-input-number :max="23"
                               :min="0"
                               :disabled="formModel.type == 'readOnly'"
                               size="small"
                               v-model="formModel.wkhour">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item class="col-md-2 col-sm-2 col-xs-12"
                          label="分"
                          label-width="50px">
              <el-input-number :max="59"
                               :min="0"
                               :disabled="formModel.type == 'readOnly'"
                               size="small"
                               v-model="formModel.wkmin">
              </el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="起止时间"
                          label-width="100px">
              <!-- 二批次-时间必填 -->
              <el-date-picker :clearable="false"
                              :editable="false"
                              size="small"
                              :disabled="formModel.type == 'readOnly'"
                              placeholder="选择日期范围"
                              type="daterange"
                              v-model="daterange">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="20">
            <el-form-item label="接收号码"
                          prop="phone"
                          label-width="100px"
                          v-if="formModel.phfile==''">
              <el-input placeholder="支持批量粘贴，号码上限：1000。多号码半角逗号分隔。"
                        type="textarea"
                        size="small"
                        :disabled="formModel.type == 'readOnly'"
                        v-model="formModel.phone"
                        v-on:blur="blurPhonestrlist"
                        :autosize="true"></el-input>
              <span style="color:#00ba97">{{spanShowCount}}</span>
              <span @click="phoneOperator"
                    style="color: orange;cursor: pointer;">{{see}}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="上传的文件"
                          prop="phfile"
                          label-width="100px"
                          v-if="formModel.phone==''">
              <div class=" pull-right">
                <!-- 新标签下载 txt会在新标签页打开 edit by sys 20210827 -->
                <a @click="downloadfile"
                   href="#"
                   style="font-style:italic"
                   v-model="formModel.phfile">
                  <i aria-hidden="true"
                     class="fa fa-sticky-note-o green"></i>
                  点此链接可下载
                </a>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="批次号"
                          label-width="100px"
                          size="small"
                          v-if="formModel.phone==''">
              <el-input v-model="formModel.defbat"
                        disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="20">
            <el-form-item label="短信内容"
                          label-width="100px"
                          prop="content">
              <el-input @keyup.native="checkContent"
                        placeholder="【签名】短信内容"
                        type="textarea"
                        size="small"
                        :autosize="true"
                        :disabled="formModel.type == 'readOnly'"
                        v-model="formModel.content"></el-input>
              <span style="color:#00ba97">{{spanShowContent}}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item class="col-md-6 col-sm-6 col-xs-12"
                          label="状态"
                          label-width="100px"
                          prop="state">
              <el-radio-group disabled
                              v-model="formModel.state">
                <el-radio label="0">启用</el-radio>
                <el-radio label="1">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="col-md-6 col-sm-6 col-xs-12"
                          label="任务号"
                          label-width="100px"
                          prop="taskno">
              <el-input v-model="formModel.taskno"
                        size="small"
                        :disabled="formModel.type == 'readOnly'"
                        style="width: 80%;"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="创建时间"
                          label-width="100px"
                          prop="cretime">
              <el-input v-model="formModel.cretime"
                        size="small"
                        :disabled="formModel.type == 'readOnly'"
                        style="width:80%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="col-md-6 col-sm-6 col-xs-12"
                          label="最后更新时间"
                          label-width="100px"
                          prop="lasttime">
              <el-input v-model="formModel.lasttime"
                        size="small"
                        :disabled="formModel.type == 'readOnly'"
                        style="width:80%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="已发送条数"
                          label-width="100px"
                          prop="sndcnt">
              <el-input v-model="formModel.sndcnt"
                        size="small"
                        :disabled="formModel.type == 'readOnly'"
                        style="width:80%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="总条数"
                          label-width="100px"
                          prop="ttlcnt">
              <el-input v-model="formModel.ttlcnt"
                        size="small"
                        :disabled="formModel.type == 'readOnly'"
                        style="width: 80%;"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注"
                          label-width="100px"
                          prop="remark">
              <el-input type="textarea"
                        size="small"
                        v-model="formModel.remark"
                        :disabled="formModel.type == 'readOnly'"
                        style="width: 95%;"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
                <el-button @click="close">
                    关闭
                  </el-button>
              </template>
    </el-dialog>
    <phonelst-dialog ref="phonelstDialog"
                     :visible.sync="dialog1Visible"
                     :phonelist="phoneListModel"
                     :phonenum="phoneListNum"></phonelst-dialog>
  </div>
</template>

<script>
import { getRcySmsDtl, fileExists } from "@/api/smssending.js";
import phonelstDialog from "@/views/SMSSending/components/phonelstDialog";
import { getproductinfo } from "@/api/product.js"
import {
  verify_Mobile_all_RegularExpression,
  verify_MobileAndIot_RegularExpression,
  verify_Mobile_Iot_RegularExpression,
  verify_Mobile_YD_RegularExpression,
  verify_Mobile_LT_RegularExpression,
  verify_Mobile_DX_RegularExpression,
  paramsToFormData
} from "@/utils/tools";
import { getEntpNoLst } from "@/utils/commonRequests";

export default {
  name: "smsdetail-dialog",
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    taskno: {
      type: String,
      default () {
        return "0";
      },
    },
  },
  components: { phonelstDialog },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.sndbatloading = true
        this.formModel = {
          ...this.formModel,
          taskno: '',
          custno: '',
          content: '',
          phone: '',
          prdtid: '',
          state: '0',
          lasttime: '',
          cretime: '',
          remark: '',
          rcylbg: '',
          rcyled: '',
          wkmon: '1',
          wkday: '1',
          wkhour: '0',
          wkmin: '0',
          frcyl: 'Y',//循环周期 Y-年  M-月初  W-月末  W-周  D-天
          ttlcnt: '',
          sndcnt: '',
          phfile: '',
          type: 'readOnly',
          defbat: '',
          inchnl: 'SMSS',
        },
          this.formModel.taskno = this.taskno
        // await this.getCustList()
        await this.getPrdtList()
        await this.getEntpList()
        await this.getData()
        this.sndbatloading = false
      }
    },
  },
  data () {
    return {
      formModel: {
        taskno: '',
        custno: '',
        content: '',
        phone: '',
        prdtid: '',
        state: '0',
        lasttime: '',
        cretime: '',
        remark: '',
        rcylbg: '',
        rcyled: '',
        wkmon: '1',
        wkday: '1',
        wkhour: '0',
        wkmin: '0',
        frcyl: 'Y',//循环周期 Y-年  M-月初  W-月末  W-周  D-天
        ttlcnt: '',
        sndcnt: '',
        phfile: '',
        type: 'readOnly',
        defbat: '',
        inchnl: 'SMSS',
      },
      daterange: [],
      customerListOptions: [],
      sndbatloading: false,
      dialog1Visible: false,
      dialog2Visible: false,
      prdtTypeOptions: [],
      spanShowCount: '共有号码：0个（移动/广电：0，联通：0，电信：0）',  // 去除物联网卡 add by zhy 20231109
      see: '',
      verify_MobileList: {//后端返回接入号码正则校验 add by hbj 20201023
        verify_Mobile_Iot: '',
        verify_Mobile_YD: '',
        verify_Mobile_LT: '',
        verify_Mobile_DX: '',
        verify_MobileAndIot: '',
        verify_OneMobileAndIot: ''
      },
      phoneListModel: {
        yd: "",
        lt: "",
        dx: "",
        ioT: "",
      },
      phoneListNum: {
        yd: "0",
        lt: "0",
        dx: "0",
        ioT: "0",
      },
      spanShowContent: '最多可输入1000个字，已输入0个字。（所有号码总计费条数0）',
      wekdayOptions: [
        { value: "1", label: "周一" },
        { value: "2", label: "周二" },
        { value: "3", label: "周三" },
        { value: "4", label: "周四" },
        { value: "5", label: "周五" },
        { value: "6", label: "周六" },
        { value: "0", label: "周日" },
      ],
    };
  },
  methods: {
    // 获取表格数据
    async getData () {
      this.sndbatloading = true;

      //拼查询条件
      let params = {};
      if (this.formModel.taskno) {
        params.taskno = this.formModel.taskno;
      } else {
        params.taskno = this.taskno
      }
      await getRcySmsDtl(params)
        .then(async (res) => {
          this.formModel.custno = res.custno
          this.formModel.prdtid = res.prdtid
          this.formModel.content = res.content
          this.formModel.cretime = res.cretime
          this.formModel.defbat = res.defbat
          this.formModel.frcyl = res.frcyl
          this.formModel.lasttime = res.lasttime
          this.formModel.phcnt = res.phcnt
          this.formModel.phfile = res.phfile
          this.formModel.phone = res.phone
          this.formModel.rcylbg = res.rcylbg
          this.formModel.rcyled = res.rcyled
          this.formModel.remark = res.remark
          this.formModel.state = res.state
          this.formModel.taskno = res.taskno
          this.formModel.ttlcnt = res.ttlcnt
          this.formModel.wkday = res.wkday
          this.formModel.wkhour = res.wkhour
          this.formModel.wkmin = res.wkmin
          this.formModel.wkmon = res.wkmon
          this.formModel.sndcnt = res.sndcnt
          this.formModel.branch = res.branch
          this.daterange = [];
          /*清空daterange数组    note by zhl*/
          /*将开始时间放到定义的daterange数组里   note by zhl*/
          this.daterange.push(new Date(res.rcylbg.replace(/-/g, "/")));
          /*将结束时间放到定义的daterange数组里   note by zhl*/
          this.daterange.push(new Date(res.rcyled.replace(/-/g, "/")));
          this.sndbatloading = false;
          this.blurPhonestrlist()
        })
        .catch((err) => {
          this.sndbatloading = false;
        });
    },
    // async getCustList () {
    //   await getCustList()
    //     .then(async (res) => {
    //       this.customerListOptions = res.data
    //     })
    // },
    /* 获取发送机构 add by zhy 20230629 */
    async getEntpList () {
      this.customerListOptions = await getEntpNoLst();
    },
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    /*接收号码列表*/
    blurPhonestrlist () {
      this.phoneListModel.dx = "";
      this.phoneListModel.lt = "";
      this.phoneListModel.yd = "";
      this.phoneListModel.ioT = "";
      this.phoneListNum = { yd: "0", lt: "0", dx: "0", ioT: "0" };
      // 适应号码包括国际 mod by hxl 20190910
      // let reg = verify_MobileAndIot_RegularExpression;
      let reg = verify_Mobile_all_RegularExpression;
      let mobiles = this.formModel.phone;
      let mobileList = mobiles.match(reg);
      let ydsum = 0,
        ltsum = 0,
        dxsum = 0,
        ioTsum = 0;
      if (mobileList) {
        /*检查是否有重复号码*/
        let repeatMobile = this.checkUniqueMobile(mobileList);
        let showMobiles = mobileList.join(",");
        this.formModel.phone = showMobiles;
        if (repeatMobile.length > 0) {
          this.$message.error(repeatMobile.join(",") + "号码重复！");
          this.spanShowCount = "";
          this.see = "";
        } else {
          // 判断非国际号码 mod by hxl 20190910
          let regs = verify_MobileAndIot_RegularExpression;
          let andIotmobileList = mobiles.match(regs);
          if (andIotmobileList) {
            let showMobiles = andIotmobileList.join();
            let ydMobileList = showMobiles.match(
              verify_Mobile_YD_RegularExpression
            ); // mod by zhj 20190215
            if (ydMobileList) {
              ydsum = ydMobileList.length;
              // 移动运营商号码列表 add By dlw at 20181105
              this.phoneListModel.yd = "";
              this.phoneListNum.yd = ydsum;
              this.phoneListModel.yd = ydMobileList.join("\r\n");
            }
            let ltMobileList = showMobiles.match(
              verify_Mobile_LT_RegularExpression
            ); // mod by zhj 20190215
            if (ltMobileList) {
              ltsum = ltMobileList.length;
              // 联通运营商号码列表 add By dlw at 20181105
              this.phoneListModel.lt = "";
              this.phoneListNum.lt = ltsum;
              this.phoneListModel.lt = ltMobileList.join("\r\n");
            }
            let dxMobileList = showMobiles.match(
              verify_Mobile_DX_RegularExpression
            ); // mod by zhj 20190215
            if (dxMobileList) {
              dxsum = dxMobileList.length;
              // 电信运营商号码列表 add By dlw at 20181105
              this.phoneListModel.dx = "";
              this.phoneListNum.dx = dxsum;
              this.phoneListModel.dx = dxMobileList.join("\r\n");
            }
            //let ioTReg = /\+?106\d{10}/g;
            let ioTMobileList = showMobiles.match(
              verify_Mobile_Iot_RegularExpression
            ); // mod by zhj 20190215
            if (ioTMobileList) {
              ioTsum = ioTMobileList.length;
              // 物联网运营商号码列表 add By dlw at 20181105
              this.phoneListModel.ioT = "";
              this.phoneListNum.ioT = ioTsum;
              this.phoneListModel.ioT = ioTMobileList.join("\r\n");
            }
          }
          // this.spanShowCount =
          //   "共有号码：" +
          //   mobileList.length +
          //   "个（移动：" +
          //   ydsum +
          //   "，联通：" +
          //   ltsum +
          //   "，电信：" +
          //   dxsum +
          //   "，物联网卡：" +
          //   ioTsum +
          //   "）";

          this.spanShowCount =
            "共有号码：" +
            mobileList.length +
            "个（移动/广电：" +
            ydsum +
            "，联通：" +
            ltsum +
            "，电信：" +
            dxsum +
            "）";
          this.see = "查看";

          /*检查号码不允许超过1000  add by zhl 2018/7/17*/
          this.phoneNum = mobileList.length;
          if (this.phoneNum > 1000) {
            this.$message.error("号码数量不能超过1000");
            return;
          }
        }
      } else {
        this.formModel.phone = "";
        this.spanShowCount = "";
        this.see = "";
      }
      // this.checkContent();
    },
    /* 获取产品 */
    getPrdtList () {
      this.prdtTypeOptions = [];
      getproductinfo().then(res => {
        var data = res.data;
        for (var i = 0; i < data.length; i++) {
          var option = { value: data[i].prdtid, label: data[i].prdtid + '-' + data[i].prdtname };
          this.prdtTypeOptions.push(option);
        }
      })
    },
    checkUniqueMobile (arr) {
      var result = [], hash = {};
      for (var i = 0, elem; (elem = arr[i]) != null; i++) {
        if (!hash[elem]) {
          hash[elem] = true;
        } else {
          if (-1 === result.indexOf(elem)) {
            result.push(elem);
          }
        }
      }
      return result;
    },
    /* 统计短信内容字数 */
    checkContent () {
      var reg = this.verify_MobileList.verify_MobileAndIot;
      var mobiles = this.formModel.phone;
      var count = mobiles.match(reg);
      count = count === null ? 0 : count.length;
      var contentF = this.formModel.content;
      this.spanShowContent = '最多可输入1000个字，已输入' + contentF.length + '个字。（所有号码总计费条数 ' + this.calcMessageCount(contentF.length, count) + '）';
    },
    /* 计算短信的条数 */
    calcMessageCount (length, count) {
      if (length <= 70) {
        return 1 * count;
      } else {
        return Math.ceil(length / 67) * count;
      }
    },
    // 进入运营商归属列表框 add By dlw at 20181105
    phoneOperator () {
      if (!this.formModel.phone) {
        // this.phoneListModel = [];
        this.phoneListModel.dx = "";
        this.phoneListModel.lt = "";
        this.phoneListModel.yd = "";
        this.phoneListModel.ioT = "";
      }
      this.dialog1Visible = true
    },
    //文件下载 add by syb 20210903
    downloadfile () {
      let params = {}
      params.filename = "/UFile/Sms/" + this.formModel.phfile
      fileExists(paramsToFormData(params)).then(res => {
        if (res.state == "0") {
          let url = "http://" + window.location.hostname + ':8001/UFile/Sms/'
          // this.$router.push('http://127.0.0.1:8001/UFile/Sms/UFile/Sms/' + this.formModel.phfile);
          window.location.href = url + this.formModel.phfile;
        }
        // else {
        //   //A服务器中文件不存在，B服务器查询(针对行内测试环境)
        //   $.ajax({
        //     type: 'get',
        //     url: file_existsb,
        //     data: { "filename": "/UFile/Sms/" + vm.formModel.phfile },
        //     success: function (res) {
        //       if (res.state == "0") {
        //         window.location.href = downloadbase2_url + '/UFile/Sms/' + vm.formModel.phfile;
        //       } else {
        //         toastr.error("文件不存在！");
        //       }
        //     }
        //   })
        // }
      })
    },
  },
};
</script>

<style scoped>
</style>