<template>
  <el-dialog :visible="visible"
             @close="close"
             width="30%"
             :close-on-click-modal="false"
             top="15vh">
    <div slot="title">
      <span style="font-size: 18px">号码导入</span>名单编号
      <span style="color: #409eff; font-size: 12px">(:{{ lscode }})</span>
    </div>
    <!-- 表单内容 -->
    <el-form :model="uploadModel"
             :rules="rules"
             :inline-message="true"
             ref="uploadModel"
             label-width="100px"
             class="showform"
             v-loading="showModel.loading">
      <el-row :gutter="20"
              style="margin-top: 20px">
        <el-col :span="16">
          <el-form-item label="导入文件"
                        prop="filename">
            <el-upload :action="uploadaction"
                       :before-upload="beforeUpload"
                       :data="upExcel"
                       :limit="1"
                       :on-exceed="handleExceed"
                       :on-error="onError"
                       :on-remove="onRemove"
                       :on-success="uploadSuccess"
                       accept=".txt,.csv"
                       class="upload-demo"
                       ref="upload">
              <el-button size="small"
                         type="primary">点击上传</el-button>
              <div class="el-upload__tip"
                   slot="tip">
                只支持txt和csv文件类型
              </div>
            </el-upload>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <!--添加 模板下载按钮连接 add by czd 2020/5/9-->
          <div>
            <span><i class="fa fa-file-text-o green"></i></span>
            <a download="sndbatsmsTemplateinfo.csv"
               href="/template/sndbatsmsTemplateinfo.csv"
               style="font-style: italic">csv &ensp;模板下载</a>
          </div>
          <div>
            <span><i class="fa fa-file-text-o green"></i></span>
            <a download="sndbatsmsTemplateinfo.txt"
               href="/template/sndbatsmsTemplateinfo.txt"
               style="font-style: italic">txt &ensp;模板下载</a>
          </div>
        </el-col>
      </el-row>
      <!-- <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注"
                        prop="remark">
            <el-input type="textarea"
                      v-model="uploadModel.remark"
                      style="width:100%"></el-input>
          </el-form-item>
        </el-col>
      </el-row> -->

      <el-row style="text-align: right">
        <!-- 底下的按钮 -->
        <el-button @click="close()"> 取 消</el-button>
        <el-button type="primary"
                   @click="importPhLst()"> 提 交</el-button>
      </el-row>
    </el-form>
  </el-dialog>
</template>

<script>
import { phonelistImport } from "@/api/PhoneList/phlstinfo.js";
import store from "@/store";
import { sndbatsms_upload, phonelist_import } from "@/utils/url";

export default {
  name: "phlstinfoupload-dialog",
  components: {},
  props: {
    lscode: {
      type: String,
      default () {
        return false;
      },
    },
    // 弹窗id
    id: {
      type: String,
      default () {
        return false;
      },
    },
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
      }
    }
  },
  data () {
    return {
      rules: {
        remark: [
          { min: 0, max: 60, message: "请输入1~60个字符", trigger: "blur" },
        ]
      },
      showModel: {
        loading: false, // 弹框是否加载中
      },
      uploadModel: {
        id: "",
        grpid: "",
        filename: "",
        loading: false,
        remark: ""
      },
      uploadaction: sndbatsms_upload,
      upExcel: {
        token: store.getters.token,
      },
    };
  },

  mounted () {
  },

  methods: {
    // 上传成功之后
    uploadSuccess (response, file, fileList) {
      if (response.rspmsg != "Success") {
        if (response.rspmsg !== null)
          this.$message.error(JSON.stringify(response.rspmsg));
        else this.$message.error("上传失败");

        this.$refs.upload.clearFiles();
        return false;
      }
      this.uploadModel.filename = response.filename;
    },
    onError (err, file, fileList) {
      this.$message.error("上传失败");
    },

    // 文件上传之前 add by zzw 20190514
    beforeUpload (file) {
      // if (this.uploadModel.filename !== "") {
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

    // 文件移除 add by zzw 20190514
    onRemove () {
      this.uploadModel.filename = "";
      this.uploadModel.remark = ""
    },

    /* 导入文件 */
    async importPhLst () {
      if (this.uploadModel.filename === "") {
        this.$message.error("请先上传文件");
        return false;
      }
      let that = this;
      let upload_url = "";
      let index = this.uploadModel.filename.lastIndexOf(".");
      let fileType = this.uploadModel.filename.substr(index + 1);
      if (fileType === "xlsx" || fileType === "xls") {
        this.$message.error("不支持Excel");
        return false;
      } else {
        upload_url = phonelist_import;
      }
      this.uploadModel.loading = true;

      const formData = new FormData();
      for (const i in this.uploadModel) {
        if (i == 'grpid') {
          formData.append("grpid", this.id);
        } else {
          formData.append(i, this.uploadModel[i]);
        }
      }
      // let params = {}
      // params.grpid = this.id
      // params.filename = this.uploadModel.filename
      // params.id = this.uploadModel.id
      await phonelistImport(formData).then(res => {
        if (res.rspcode === "00000") {
          let message = "";
          let msgType = "success";
          if (res.insph == 0) {
            message = "导入失败";
            msgType = "error";
          } else {
            message =
              '<div class="row" style="padding-left: 10px;line-height: 1.5">' +
              "<div>导入成功!</div>" +
              '<div class="pull-left"> ' +
              "<div>号码总数 : " +
              res.total +
              "</div> " +
              '<div>非法总数 : <span style="color: red">' +
              res.errorph +
              "</span></div> " +
              "</div>" +
              '<div class="pull-left" style="padding-left: 30px">' +
              "<div>成功总数 : " +
              res.insph +
              "</div>" +
              '<div>已存在数 : <span style="color: red">' +
              res.existph +
              "</span></div> " +
              "</div> " +
              "</div>";

            msgType = "success";
          }

          this.$message({
            // 将 message 就会被当作 HTML 片段处理
            dangerouslyUseHTMLString: true,
            message: message,
            type: msgType,
          });
          this.close();
          this.$emit("get-data");
        }
      });
    },

    // 关闭弹窗事件
    close () {
      this.onRemove();
      this.$refs.upload.clearFiles();
      this.$emit("update:visible", false);
    },
    handleExceed () {
      this.$message.error('只能上传一个文件')
    }
  },
};
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
}
/* showform展示用的 */
/* 标签去除间距 */
>>> .showform .el-form-item .error-tip {
  position: absolute;
  right: 6px;
  top: 0;
  transition: 0.2s;
}

>>> .showform
  .el-form-item.is-error
  .el-form-item__content
  .el-select
  + .error-tip.sele {
  right: 29px;
}

>>> .showform .el-form-item.is-error .error-tip {
  color: #f74439;
}

>>> .showform
  .el-form-item.is-error
  .el-form-item__content
  .el-select
  + .error-tip {
  right: 26px;
}

@media screen and (min-width: 1201px) {
  >>> .tabStyle {
    max-height: 100vh;
    overflow-y: auto;
  }
}

@media screen and (max-width: 1201px) {
  >>> .tabStyle {
    max-height: 100vh;
    overflow-y: auto;
  }
}

@media screen and (max-width: 1201px) {
  >>> .tabStyle {
    max-height: 100vh;
    overflow-y: auto;
  }
}
</style>

