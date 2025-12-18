<template>
  <div>
    <el-dialog title="号码分类"
               :visible="visible"
               @close="close"
               top="5vh"
               width="70%">
      <el-form label-width="80px"
               :model="formModel"
               style="border-bottom: 1px solid #cccccc">
        <el-row>
          <p style="color: red">
            温馨提示：该页面用于号码运营商分类功能，如号码个数超出1000个，请使用文件上传功能。
          </p>
        </el-row>
        <br />
        <el-row>
          <el-form-item label="手机号码">
            <el-input type="textarea"
                      :rows="7"
                      placeholder="支持批量粘贴，号码上限：1000。多号码半角逗号分隔。"
                      v-model="formModel.phone"
                      v-on:blur="blurPhonestrlist"></el-input>
            <span style="color: #00ba97">{{ spanShowCount }}</span>
            <a @click="phoneOperator"
               style="color: orange">{{ see }}</a>
          </el-form-item>
        </el-row>
      </el-form>
      <br />
      <el-form label-width="80px"
               :model="formModel">
        <el-row :gutter="20">
          <el-col :span="10">
            <el-form-item required
                          label="导入文件"
                          prop="filename">
              <el-upload class="upload-demo"
                         ref="upload"
                         :action="uploadaction"
                         :data="showModel"
                         :on-success="uploadSuccess"
                         :before-upload="beforeUpload"
                         :limit="1"
                         :on-exceed="handleExceed"
                         :on-remove="onRemove"
                         accept=".xlsx,.xls,.txt">
                <el-button type="primary"
                           size="mini">点击上传</el-button>
                <div slot="tip"
                     class="el-upload__tip">
                  只支持Excel2003-2016 xlsx/xls 及 txt 文件类型
                </div>
              </el-upload>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label=""
                          prop="isrepeat">
              <el-checkbox v-model="formModel.isrepeat"
                           true-label="0"
                           false-label="1">号码去重</el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item>
              <span><i class="fa fa-file-excel-o green"></i></span>
              <a style="font-style: italic"
                 href="/template/sndbatsmsTemplate.xlsx">
                xlsx 模板下载</a>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item>
              <span><i class="fa fa-file-excel-o green"></i></span>
              <a style="font-style: italic"
                 href="/template/sndbatsmsTemplate.txt"
                 download="sndbatsmsTemplate.txt">
                txt 模板下载</a>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="">
              <a id="downPdf"
                 href="#"></a>
              <el-button type="primary"
                         @click="excelExport('formModel')"
                         :loading="loading"
                         size="small">号码分类</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
    <phonelst-dialog ref="phonelstDialog"
                     :visible.sync="dialogVisible"
                     :phonelist="phoneListModel"
                     :phonenum="phoneListNum"></phonelst-dialog>
  </div>
</template>
  
<script>
import {
  verify_Mobile_all_RegularExpression,
  verify_MobileAndIot_RegularExpression,
  verify_Mobile_Iot_RegularExpression,
  verify_Mobile_YD_RegularExpression,
  verify_Mobile_LT_RegularExpression,
  verify_Mobile_DX_RegularExpression,
} from "@/utils/tools";
import phonelstDialog from "@/views/SMSSending/components/phonelstDialog";
import { sndbatsms_upload, use_image_url } from "@/utils/url";
import store from "@/store";
import { sortExcel } from "@/api/smssending.js";

export default {
  name: "phonesort-dialog",
  components: {
    phonelstDialog,
  },
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  watch: {},
  data () {
    return {
      spanShowCount: "共有号码：0个（移动/广电：0，联通：0，电信：0）", // 去除物联网卡 add by zhy 20231109
      see: "",
      formModel: {
        phone: "",
        filename: "",
        uid: "",
        isrepeat: "0",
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
      dialogVisible: false,
      uploadaction: sndbatsms_upload,
      /*在前端页面上传文件中调用 node by zhl*/
      showModel: {
        token: store.getters.token,
      },
      loading: false,
    };
  },
  mouted () {
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    /* 调用号码列表弹窗 */
    phoneOperator () {
      if (!this.formModel.phone) {
        this.phoneListModel = [];
      }
      this.dialogVisible = true;
    },
    /* 号码列表blur事件 */
    blurPhonestrlist: function () {
      this.phoneListModel = [];
      this.phoneListNum = { yd: "0", lt: "0", dx: "0", ioT: "0" };
      // 适应号码包括国际 mod by hxl 20190910
      // var reg = verify_MobileAndIot_RegularExpression;
      var reg = verify_Mobile_all_RegularExpression;
      var mobiles = this.formModel.phone;
      var mobileList = mobiles.match(reg);
      var ydsum = 0,
        ltsum = 0,
        dxsum = 0,
        ioTsum = 0;
      if (mobileList) {
        /*检查是否有重复号码*/
        var repeatMobile = this.checkUniqueMobile(mobileList);
        var showMobiles = mobileList.join(",");
        this.formModel.phone = showMobiles;
        if (repeatMobile.length > 0) {
          this.$message.error(repeatMobile.join(",") + "号码重复！");
          this.spanShowCount = "";
          this.see = "";
        } else {
          // 判断非国际号码 mod by hxl 20190910
          var regs = verify_MobileAndIot_RegularExpression;
          var andIotmobileList = mobiles.match(regs);
          if (andIotmobileList) {
            var showMobiles = andIotmobileList.join();
            var ydMobileList = showMobiles.match(
              verify_Mobile_YD_RegularExpression
            ); // mod by zhj 20190215
            if (ydMobileList) {
              ydsum = ydMobileList.length;
              // 移动运营商号码列表 add By dlw at 20181105
              this.phoneListModel.yd = [];
              this.phoneListNum.yd = ydsum;
              this.phoneListModel.yd = ydMobileList.join("\r\n");
            }
            var ltMobileList = showMobiles.match(
              verify_Mobile_LT_RegularExpression
            ); // mod by zhj 20190215
            if (ltMobileList) {
              ltsum = ltMobileList.length;
              // 联通运营商号码列表 add By dlw at 20181105
              this.phoneListModel.lt = [];
              this.phoneListNum.lt = ltsum;
              this.phoneListModel.lt = ltMobileList.join("\r\n");
            }
            var dxMobileList = showMobiles.match(
              verify_Mobile_DX_RegularExpression
            ); // mod by zhj 20190215
            if (dxMobileList) {
              dxsum = dxMobileList.length;
              // 电信运营商号码列表 add By dlw at 20181105
              this.phoneListModel.dx = [];
              this.phoneListNum.dx = dxsum;
              this.phoneListModel.dx = dxMobileList.join("\r\n");
            }
            //var ioTReg = /\+?106\d{10}/g;
            var ioTMobileList = showMobiles.match(
              verify_Mobile_Iot_RegularExpression
            ); // mod by zhj 20190215
            if (ioTMobileList) {
              ioTsum = ioTMobileList.length;
              // 物联网运营商号码列表 add By dlw at 20181105
              this.phoneListModel.ioT = [];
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
      this.checkContent();
    },
    /* 去除重复号码 */
    checkUniqueMobile: function (arr) {
      var result = [],
        hash = {};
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
    /* 上传成功之后 */
    uploadSuccess: function (response, file, fileList) {
      this.formModel.filename = response.filename;
      if (response.rspmsg != "Success") {
        this.$message.error(JSON.stringify(response.rspmsg));
      }
    },
    /* 文件上传之前 */
    beforeUpload: function (file) {
      // if (this.formModel.filename !== "") {
      //   this.$message.error("只能上传一个文件");
      //   return false;
      // }
      let index = file.name.lastIndexOf(".");
      let fileType = file.name.substr(index + 1);
      if (fileType !== "xlsx" && fileType !== "xls" && fileType !== "txt" && fileType !== "csv") {
        this.$message.error("只支持txt及csv文件类型");
        return false;
      }
    },
    handleExceed () {
      this.$message.error("只能上传一个文件");
    },
    /* 文件上传之前 */
    onRemove: function () {
      this.formModel.filename = "";
    },
    /* 导出（号码分类） */
    async excelExport () {
      this.loading = true;
      var that = this;
      if (!this.formModel.filename) {
        this.$message.error("请上传文件");
        this.loading = false;
        return;
      }
      let params = {};
      params.filename = this.formModel.filename;
      params.isrepeat = this.formModel.isrepeat;
      const res = await sortExcel(params);
      if (res.rspcode == "00000") {
        this.$message.success("操作成功");
        var a = document.getElementById("downPdf");
        a.href = use_image_url + res.filename;
        a.download = use_image_url + res.filename;
        a.click();
        that.$refs.upload.clearFiles();
        this.formModel.filename = "";
      } else {
        /* 弹出框提示错误 */
        that.$refs.upload.clearFiles();
        this.formModel.filename = "";
        // this.$message.error(res.rspcode + "-" + res.rspmsg);
      }
      this.loading = false;
    },
  },
};
</script>
  
<style scoped>
</style>