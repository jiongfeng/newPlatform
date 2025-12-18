<template>
  <el-dialog title="浏览三要素验证"
             :visible="visible"
             top="15vh"
             :close-on-click-modal="false"
             @close="close">
    <el-form :model="formModel"
             ref="formModel"
             v-loading="loading"
             label-width="100px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="归属机构："
                        prop="custno">
            <el-input disabled
                      style="width:60%"
                      v-model="formModel.orgno"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="批次号"
                        prop="batno">
            <el-input disabled
                      v-model="formModel.batno"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="上传的文件"
                        prop="upfile">
            <div class="pull-left">
              <!-- 新标签下载 txt会在新标签页打开 edit by sys 20210827 -->
              <a href="#"
                 @click="downloadfile"
                 style="font-style:italic;color: #337ab7;"
                 v-model="formModel.upfile">
                <i aria-hidden="true"
                   class="fa fa-sticky-note-o green"></i>
                点此链接可下载
              </a>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="验证结果"
                        prop="downfile">
            <div class="pull-left">
              <!-- 新标签下载 txt会在新标签页打开 edit by sys 20210827 -->
              <a href="#"
                 @click="downlastfile"
                 style="font-style:italic;color: #337ab7;"
                 v-model="formModel.downfile">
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
          <el-form-item label="验证成功数"
                        prop="succcnt">
            <el-input disabled
                      v-model="formModel.succcnt"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="总条数"
                        prop="ttlcnt">
            <el-input disabled
                      v-model="formModel.ttlcnt"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="创建时间"
                        prop="cretime">
            <el-input disabled
                      v-model="formModel.cretime"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最后更新时间"
                        prop="lasttime">
            <el-input disabled
                      v-model="formModel.lasttime"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="状态"
                        prop="state">
            <el-radio-group disabled
                            v-model="formModel.status">
              <el-radio label="1">未处理</el-radio>
              <el-radio label="2">处理中</el-radio>
              <el-radio label="3">处理成功</el-radio>
              <el-radio label="4">处理失败</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注"
                        prop="remark">
            <el-input type="textarea"
                      v-model="formModel.remark"></el-input>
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
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import { getdetail } from "@/api/checkapi";
import { fileExists } from "@/api/smssending.js";
import { use_base_url } from '@/utils/url';

export default {
  name: "checktri-dialog",
  props: ["visible", "id"],
  watch: {
    async visible (value, oldValue) {
      if (value) {
        this.formModel = {
          ...this.formModel,
          batno: '',
          upfile: '',
          downfile: '',
          succcnt: '',
          ttlcnt: '',
          cretime: '',
          lasttime: '',
          remark: '',
          status: '',
          orgno: '',
          url: "",
          filename: ""
        }
        await this.getInfo(this.id)
      }
    }
  },
  computed: {
  },
  data () {
    return {
      formModel: {
        batno: '',
        upfile: '',
        downfile: '',
        succcnt: '',
        ttlcnt: '',
        cretime: '',
        lasttime: '',
        remark: '',
        status: '',
        orgno: '',
        url: "",
        filename: ""
      },
      showModel: {
        linkfile: '',
      },
      orgListOptions: [],
      customerListOptions: [],
      prdtTypeOptions: [],
      loading: false
    }
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    /* 获取单条信息 */
    getInfo (uid) {
      this.loading = true
      let params = {}
      params.batno = uid
      getdetail(params).then(res => {
        if (res.rspcode === "00000") {
          /* 给Vue的Data赋值 */
          for (var p in this.formModel) {
            if (res[p]) {
              this.formModel[p] = res[p];
            }
          }
          for (var i = 0; i < this.orgListOptions.length; i++) {
            if (this.orgListOptions[i].value === this.formModel.orgno) {
              this.formModel.orgno = this.orgListOptions[i].label;
            }
          }
        }
        // else {
        //   /* 弹出框提示错误 */
        //   this.$message.error(res.rspmsg);
        // }
        this.loading = false
      })
    },
    //文件下载 
    downlastfile () {
      if (this.formModel.downfile == '') {
        if (this.formModel.status == '1') {
          this.$message.error("文件未处理，请在文件处理结束后下载！");
        } else if (this.formModel.status == '2') {
          this.$message.error("文件正在处理，请在文件处理结束后下载！");
        }
      } else {
        let params = {}
        params.filename = "/" + this.formModel.downfile
        fileExists(paramsToFormData(params)).then(res => {
          if (res.state == "0") {
            window.location.href = use_base_url + '/' + this.formModel.downfile;
          }
        })
      }
    },
    downloadfile () {
      let params = {}
      params.filename = "/" + this.formModel.upfile
      fileExists(paramsToFormData(params)).then(res => {
        if (res.state == "0") {
          window.location.href = use_base_url + '/' + this.formModel.upfile;
        }
      })
    },
  }
}
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
.green {
  color: #1ab394;
}
.pull-left {
  margin-left: 30px;
}
</style>
