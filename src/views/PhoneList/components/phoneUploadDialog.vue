<template>
  <el-dialog title="携号转网号码导入"
             :visible="visible"
             @close="close"
             width="40%"
             :close-on-click-modal="false"
             top="15vh">
    <!-- 表单内容 -->
    <el-form :model="uploadModel"
             :rules="rules"
             :inline-message="true"
             ref="uploadModel"
             label-width="100px"
             class="showform"
             v-loading="showModel.loading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="省份"
                        prop="province">
            <el-select v-model="uploadModel.province"
                       size="mini"
                       :filterable="true"
                       :clearable="true"
                       placeholder="请选择">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.provinceOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="导入文件"
                        prop="filename">
            <el-upload :action="uploadaction"
                       :before-upload="beforeUpload"
                       :data="upExcel"
                       :on-error="onError"
                       :on-remove="onRemove"
                       :limit="1"
                       :on-exceed="handleExceed"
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
        <el-col :span="12">
          <!--添加 模板下载按钮连接 add by czd 2020/5/9-->
          <div>
            <span><i class="fa fa-file-text-o green"></i></span>
            <a download="phtrsTemplate.csv"
               href="/template/phtrsTemplate.csv"
               style="font-style: italic">csv &ensp;模板下载</a>
          </div>
          <div>
            <span><i class="fa fa-file-text-o green"></i></span>
            <a download="phtrsTemplate.txt"
               href="/template/phtrsTemplate.txt"
               style="font-style: italic">txt &ensp;模板下载</a>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="包含标题行"
                        prop="tilterow">
            <el-radio-group v-model="uploadModel.tilterow">
              <el-radio label="0">否</el-radio>
              <el-radio label="1">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row style="text-align: right">
        <!-- 底下的按钮 -->
        <el-button @click="close()"> 取 消 </el-button>
        <el-button type="primary"
                   @click="importPhtrs()"> 提 交 </el-button>
      </el-row>
    </el-form>
  </el-dialog>
</template>

    <script>
import { getProvinceLst } from "@/api/basicSetting";
import { phtrsImportCsv } from "@/api/phtrs";
import store from "@/store";
import { sndbatsms_upload, phtrs_import_csv } from "@/utils/url";

export default {
  name: "phoneUpload-dialog",
  components: {},
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  watch: {
    // 弹框显示、关闭时的操作
    async visible (value, oldVal) {
      if (value) {
        // 模态框显示
        this.uploadModel.filename = "";
        this.resetForm("uploadModel");
        await this.$nextTick(async () => {
          await this.$refs.upload.clearFiles();
        })
        await this.getProvince();
      }
    },
  },
  data () {
    return {
      rules: {
        filename: [{ required: true }],
        province: [
          { required: true, message: "请选择省份", trigger: "blur" },
        ]
      },
      showModel: {
        // entpList: [], // 客户列表
        provinceOptions: [],
        loading: false, // 弹框是否加载中
      },
      uploadModel: {
        // add by zzw 20190514
        province: "",
        filename: "",
        tilterow: "1", // 默认值修改 edit by czd 2020/5/13
        loading: false,
      },
      // dialogFormVisible: false,
      uploadaction: sndbatsms_upload,
      upExcel: {
        token: store.getters.token,
      },
    };
  },

  async mounted () {
  },

  methods: {
    resetForm (formName) {
      if (this.$refs[formName]) {
        this.uploadModel.province = ''
        this.$refs[formName].resetFields();
      }
    },
    // 获取省份列表
    async getProvince () {
      this.showModel.provinceOptions = []
      let data = new FormData();
      const province = await getProvinceLst(data);
      for (let i = 0; i < province.data.length; i++) {
        this.showModel.provinceOptions.push({
          value: province.data[i].code,
          label: province.data[i].name,
        });
      }
    },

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
    handleExceed () {
      this.$message.error("只能上传一个文件");
    },
    // 文件上传之前 add by zzw 20190514
    beforeUpload (file) {
      let index = file.name.lastIndexOf(".");
      let fileType = file.name.substr(index + 1);
      if (fileType !== "xlsx" && fileType !== "xls" && fileType !== "txt" && fileType !== "csv") {
        this.$message.error("只支持txt及csv文件类型");
        return false;
      }

      // if (this.uploadModel.filename !== "") {
      //   this.$message.error("只能上传一个文件");
      //   return false;
      // }
    },

    // 文件移除 add by zzw 20190514
    onRemove () {
      this.uploadModel.filename = "";
      this.$refs.upload.clearFiles();
    },

    // 导入文件 add by zzw 20190514
    async importPhtrs () {
      if (this.uploadModel.province === "") {
        this.$message.error("请先选择省份");
        return false;
      }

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
        upload_url = phtrs_import_csv;
      }
      // this.dialogFormVisible = false;
      this.uploadModel.loading = true;

      const formData = new FormData();
      for (const i in this.uploadModel) {
        formData.append(i, this.uploadModel[i]);
      }
      await phtrsImportCsv(formData).then(res => {
        if (res.rspcode == "00000") {
          let message =
            '<div class="row" style="padding-left: 10px">' +
            "<div>导入成功!</div>" +
            '<div class="pull-left"> ' +
            "<div>号码总数 : " +
            res.total +
            "</div> " +
            '<div>已存在数 : <span style="color: red">' +
            res.existph +
            "</span></div> " +
            "<div>被忽略数 : " +
            res.ignoreph +
            "</div>" +
            "</div>" +
            '<div class="pull-left" style="padding-left: 30px">' +
            "<div>导入成功数 : " +
            res.insph +
            "</div>" +
            '<div>非法号码数 : <span style="color: red">' +
            res.errorph +
            "</span></div> " +
            "<div>删除号码数 : " +
            res.delph +
            "</div> " +
            "</div> " +
            "</div>";
          this.$emit("update:visible", false);
          this.$emit("get-data");
          this.$message({
            // 将 message 就会被当作 HTML 片段处理
            dangerouslyUseHTMLString: true,
            message: message,
            type: "success",
          });

          // this.dialogFormVisible = false;
        }
        this.$emit("update:visible", false);
      })
    },

    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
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
