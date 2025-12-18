<template>
  <el-dialog title="号码导入"
             :visible="visible"
             @close="close"
             width="30%"
             :close-on-click-modal="false"
             style="margin-top: -10vh">
    <el-form :model="formModel"
             ref="formModel"
             label-width="100px">
      <el-form-item required
                    label="导入文件"
                    prop=""
                    ref="filename">
        <el-row>
          <el-col :span="12">
            <el-upload :action="uploadaction"
                       :before-upload="beforeUpload"
                       :data="showModel"
                       :limit="1"
                       :on-exceed="handleExceed"
                       :on-remove="onRemove"
                       :on-success="uploadSuccess"
                       accept=".csv,.txt"
                       class="upload-demo"
                       ref="upload">
              <el-button size="small"
                         type="primary">点击上传</el-button>
              <div slot="tip"
                   class="el-upload__tip"
                   style="width: 250px">
                只支持txt及csv文件类型
              </div>
            </el-upload>
          </el-col>
          <!--布局调整 add by hxl 20190517-->
          <el-col :span="12">
            <div>
              <span><i class="fa fa-file-text-o green"></i></span>
              <a download="phtrsTemplate.csv"
                 href="/template/sndbatsmsTemplate.csv"
                 style="font-style: italic">csv &ensp;模板下载</a>
            </div>
            <div>
              <span><i class="fa fa-file-text-o green"></i></span>
              <a download="phtrsTemplate.txt"
                 href="/template/sndbatsmsTemplate.txt"
                 style="font-style: italic">txt &ensp;模板下载</a>
            </div>
          </el-col>
        </el-row>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary"
                 @click="submitUpload">确定</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { getSignStat } from "@/api/signedquery.js";
import store from "@/store";
import { sndbatsms_upload } from "@/utils/url";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "signedupload-dialog",
  props: {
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
      uploadaction: sndbatsms_upload,
      formModel: {
        filename: "",
      },
      showModel: {
        token: store.getters.token,
        inChnlOptions: [],
      },
    };
  },
  async mounted () { },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
      this.formModel.filename = "";
      this.$refs.upload.clearFiles();
    },
    // 文件上传之前
    beforeUpload () {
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
    // 文件删除之前
    onRemove () {
      this.formModel.filename = "";
    },
    // 文件上传之后
    uploadSuccess (response) {
      this.formModel.filename = response.filename;
      if (response.rspmsg != "Success") {
        this.$message.error(response.rspmsg);
      }
    },
    handleExceed () {
      this.$message.error("只能上传一个文件");
    },
    // 文件上传确认
    async submitUpload () {
      let params = {};
      params.filename = this.formModel.filename;

      const res = await getSignStat(paramsToFormData(params));
      if (res.rspcode != "00000") {
        this.$message.error("提交失败," + res.rspmsg);
      } else {
        // let len = 0;
        let rows = [];
        for (let i = 0; i < res.data.length; i++) {
          rows = rows.concat(res.data[i].data);
        }
        // 提示成功 add by czd 2020/7/9
        if (rows != "") {
          this.$message.success("提交成功");
          this.$emit("successformdata", rows);
        } else {
          this.$message.error("该文件中的手机号码均未签约");
        }
      }
      this.close();
    },
  },
};
</script>

<style scoped>
</style>