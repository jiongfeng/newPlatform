<template>
  <el-dialog title="详细"
             @close="close"
             width="60%"
             :visible="visible"
             :close-on-click-modal="false"
             style="margin-top: -10vh">
    <el-form label-position="right"
             label-width="100px"
             :model="detailModel"
             v-loading="loading"
             ref="addupform">
      <div class="elform">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="上传者：">
              <el-input v-model="username"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业务模块：">
              <el-input v-model="detailModel.bsnsctgy"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="文件名：">
                <div>
                  <a href="#"
                     v-model="detailModel.filenm"
                     @click="downloadfile"
                     style="font-style:italic;margin-left: 12px;"
                     title=".txt文件下载需手动处理,右键链接,选择'从链接另存文件为'">
                    <i class="fa fa-sticky-note-o RoyalBlue"
                       aria-hidden="true"></i>
                    {{detailModel.filenm}}
                  </a>
                  <span style="color: gray;font-size: smaller;margin-left: 5px;">（点击下载）</span>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="类型：">
                <el-input v-model="detailModel.fctgy"
                          disabled></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-col :span="12">
            <el-form-item label="文件大小：">
              <el-input v-model="detailModel.filesize"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态：">
              <el-input v-model="detailModel.state"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="总条数：">
              <el-input v-model="detailModel.ttlcnt"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="错误条数：">
              <el-input v-model="detailModel.errcnt"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="插入条数：">
              <el-input v-model="detailModel.inscnt"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="更新条数：">
              <el-input v-model="detailModel.updcnt"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上传时间：">
              <el-input v-model="detailModel.imprttime"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="处理时间：">
              <el-input v-model="detailModel.dealtime"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="完成时间：">
              <el-input v-model="detailModel.donetime"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="处理程序：">
              <el-input v-model="detailModel.dealprg"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="参数数据：">
              <el-input v-model="detailModel.prmjson"
                        type="textarea"
                        autosize
                        style="width: 100%;"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注："
                          prop="remark">
              <el-input type="textarea"
                        v-model="detailModel.remark"
                        disabled
                        style="width: 100%;"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { dataimpGetdetail } from "@/api/dataimp";
import { fileExists } from "@/api/smssending.js";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "dataimpDialog",
  props: ["visible", "dialogId", "username"],
  watch: {
    visible (value) {
      if (value) {
        this.detailModel = {
          ...this.detailModel,
          bsnsctgy: '',   //业务模块
          prmjson: '',    //导入参数数据
          filenm: '',     //文件名
          fileext: '',    //文件类型
          filesize: '',   //文件大小
          state: '',      //状态
          remark: '',     //备注
          ttlcnt: '',     //数据总条数
          errcnt: '',     //数据错误条数
          inscnt: '',     //插入条数
          updcnt: '',     //更新条数
          imprttime: '',  //上传时间
          imprtuid: '',   //上传uid
          dealtime: '',   //处理开始时间
          dealprg: '',    //处理程序
          donetime: '',   //处理完成时间
          linkfile: '',    //文件下载链接
          fctgy: '',       //业务类型
        }
        this.getInfo()
      }
    },
  },
  data () {
    return {
      detailModel: {
        bsnsctgy: '',   //业务模块
        prmjson: '',    //导入参数数据
        filenm: '',     //文件名
        fileext: '',    //文件类型
        filesize: '',   //文件大小
        state: '',      //状态
        remark: '',     //备注
        ttlcnt: '',     //数据总条数
        errcnt: '',     //数据错误条数
        inscnt: '',     //插入条数
        updcnt: '',     //更新条数
        imprttime: '',  //上传时间
        imprtuid: '',   //上传uid
        dealtime: '',   //处理开始时间
        dealprg: '',    //处理程序
        donetime: '',   //处理完成时间
        linkfile: '',    //文件下载链接
        fctgy: '',       //业务类型
      },
      loading: false
    };
  },
  mounted () { },
  methods: {
    //格式化日期
    formatDateTime (strDate) {
      if (strDate) {
        return strDate.replace(
          /^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/,
          "$1-$2-$3 $4:$5:$6.$7"
        );
      }
      return strDate;
    },
    //关闭按钮
    close () {
      this.$emit("update:visible", false);
    },
    //文件下载 add by syb 20210903
    downloadfile () {
      let params = {}
      params.filename = "/UFile/Sms/" + this.detailModel.filenm
      fileExists(paramsToFormData(params)).then(res => {
        if (res.state == "0") {
          let url = "http://" + window.location.hostname + ':8001/UFile/Sms/'
          // let url = "http://1.13.158.129:8001/UFile/Sms/"
          window.location.href = url + this.detailModel.filenm;
        }
      })
    },
    /* 获取操作流水单条信息 */
    getInfo () {
      this.loading = true
      let params = {}
      params.id = this.dialogId
      dataimpGetdetail(params).then(res => {
        if (res.rspcode === "00000") {
          /* 给Vue的Data赋值 */
          var bsnsctgy = res.bsnsctgy;
          var bsnsctgyType = "";
          switch (bsnsctgy) {
            case "BatSms":
              bsnsctgyType = "批量短信";
              break;
          };
          var dataStr = JSON.parse(res.prmjson);
          if (dataStr.fctgy == 0 || dataStr.fctgy == undefined) {
            this.detailModel.fctgy = "普通批量"
          } else if (dataStr.fctgy == 1) {
            this.detailModel.fctgy = "定制短信"
          } else if (dataStr.fctgy == 2) {
            this.detailModel.fctgy = "批量循环"
          } else {
            this.detailModel.fctgy = dataStr.fctgy
          }
          this.detailModel.bsnsctgy = bsnsctgyType;
          this.detailModel.dealprg = res.dealprg;
          this.detailModel.dealtime = res.dealtime;
          this.detailModel.donetime = res.donetime;
          this.detailModel.errcnt = res.errcnt;
          this.detailModel.fileext = res.fileext;
          this.detailModel.filenm = res.filenm;
          this.detailModel.linkfile = 'http://127.0.0.1:8001/UFile/Sms//' + res.filenm;
          var fsize = ''
          if (res.filesize < 1024) {
            fsize = res.filesize + ' B';
          } else if (res.filesize >= 1024 && res.filesize < 1048576) {
            var size = Math.round(res.filesize / 1024 * 10) / 10
            fsize = size + ' K';
          } else if (res.filesize > 1048576) {
            var size = Math.round(res.filesize / 1048576 * 10) / 10
            fsize = size + ' M';
          } else {
            fsize = ''
          }
          this.detailModel.filesize = fsize;
          this.detailModel.id = res.id;
          this.detailModel.imprttime = res.imprttime;
          this.detailModel.imprtuid = res.imprtuid;
          this.detailModel.inscnt = res.inscnt;
          this.detailModel.remark = res.remark;
          this.detailModel.prmjson = res.prmjson;
          this.detailModel.rspcode = res.rspcode;
          var state = res.state;
          var stateType = "";
          switch (state) {
            case "0":
              stateType = "待处理";
              break;
            case "1":
              stateType = "处理中";
              break;
            case "2":
              stateType = "已完成";
              break;
            case "3":
              stateType = "失败";
              break;
            case "7":
              stateType = "已废弃";
              break;
          };
          this.detailModel.state = stateType;
          this.detailModel.ttlcnt = res.ttlcnt;
          this.detailModel.updcnt = res.updcnt;
          this.loading = false
        }
        // else {
        //   /* 弹出框提示错误 */
        //   this.$message.error(res.HostCode + '-' + res.HostMsg);
        //   this.loading = false
        // }
      })
    },
  },
};
</script>

<style scoped>
/deep/ .el-dialog__body {
  padding: 10px 20px;
}

/deep/.el-form-item {
  margin-bottom: 5px;
}
</style>
<style>
.btnsas {
  height: 25px;
  margin-top: 10px;
  width: 25px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.elform .el-col-12 {
  margin-bottom: 10px;
}
.elform .el-col-24 {
  margin-bottom: 10px !important;
}
</style>