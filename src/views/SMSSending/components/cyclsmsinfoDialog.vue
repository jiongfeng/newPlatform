<template>
  <div>
    <el-dialog title="详细"
               :visible="visible"
               @close="close"
               top="5vh"
               :close-on-click-modal="false"
               width="60%">
      <el-form label-width="100px"
               :model="formModel"
               ref="formModel">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="ID">
              <el-input disabled
                        v-model="formModel.id"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="机构号">
              <el-input disabled
                        v-model="formModel.custno"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="用户扩展">
              <el-input disabled
                        v-model="formModel.extrano"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="号码数量">
              <el-input disabled
                        v-model="formModel.phcnt"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产品编号">
              <el-input disabled
                        v-model="formModel.prdtid"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="任务号">
              <el-input disabled
                        v-model="formModel.taskno"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="上传的文件"
                          v-if="formModel.phone == ''">
              <el-col :span="10">
                <div class=" pull-right">
                  <!-- 新标签下载 txt会在新标签页打开 edit by sys 20210827 -->
                  <a href="#"
                     @click="downloadfile"
                     style="font-style:italic"
                     v-model="formModel.phfile">
                    <i aria-hidden="true"
                       class="fa fa-sticky-note-o green"></i>
                    点此链接可下载
                  </a>
                </div>
              </el-col>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="批次号"
                          v-if="formModel.phone == ''">
              <el-input disabled
                        v-model="formModel.batno"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="目的号码"
                          v-if="formModel.phfile == ''">
              <el-input type="textarea"
                        rows="5"
                        v-model="formModel.phone"
                        style="width: 96%"
                        disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="短信内容">
              <el-input type="textarea"
                        v-model="formModel.content"
                        style="width: 96%"
                        disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发送状态">
              <!--<el-input v-model="detailModel.status" disabled></el-input>-->
              <el-select v-model="formModel.state"
                         clearable
                         placeholder="请选择"
                         disabled
                         style="width: 90%">
                <el-option v-for="item in statusOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="返回码">
              <el-input v-model="formModel.rescode"
                        style="width: 90%"
                        disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发送时间">
              <el-input v-model="formModel.sndtime"
                        style="width: 90%"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最后更新时间">
              <el-input v-model="formModel.lasttime"
                        style="width: 90%"
                        disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input type="textarea"
                        v-model="formModel.remark"
                        style="width: 96%"
                        disabled></el-input>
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
  </div>
</template>

<script>
import { getCyclSmsInfo } from "@/api/smssending.js";
import { fileExists } from "@/api/smssending.js";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "cyclsmsinfo-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    id: {
      type: String,
      default () {
        return "0";
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.resetForm()
        await this.getCyclSmsInfo(this.id);
      }
    },
  },
  computed: {},
  data () {
    return {
      formModel: {
        custno: "",
        phone: "",
        prdtid: "",
        id: "",
        taskno: "",
        content: "",
        extrano: "",
        state: "",
        sndtime: "",
        lasttime: "",
        rescode: "",
        phcnt: "",
        remark: "",
        phfile: "",
        batno: "",
      },
      statusOptions: [
        { value: "0", label: "未提交" },
        { value: "1", label: "提交成功" },
        { value: "2", label: "提交失败" },
        { value: "3", label: "处理中" },
        { value: "9", label: "已终止" },
      ],
    };
  },
  mounted () { },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    /* 获取详情 */
    async getCyclSmsInfo () {
      let res = await getCyclSmsInfo({ id: this.id });
      if (res.rspcode == "00000") {
        /* 给Vue的Data赋值 */
        for (let p in this.formModel) {
          if (res[p]) {
            this.formModel[p] = res[p];
          }
        }
      }
    },
    downloadfile () {
      let params = {}
      params.filename = '/' + this.formModel.phfile
      fileExists(paramsToFormData(params)).then(res => {
        if (res.state == "0") {
          let url = "http://" + window.location.hostname + ':8001/'
          // let url = "http://1.13.158.129:8001"
          window.location.href = url + this.formModel.phfile;
        }
      })
    },
    resetForm () {
      this.formModel.custno = ""
      this.formModel.phone = ""
      this.formModel.prdtid = ""
      this.formModel.id = ""
      this.formModel.content = ""
      this.formModel.extrano = ""
      this.formModel.state = ""
      this.formModel.lasttime = ""
      this.formModel.rescode = ""
      this.formModel.phcnt = ""
      this.formModel.remark = ""
      this.formModel.phfile = ""
      this.formModel.batno = ""
      this.formModel.phcnt = ""
    },
  }
};
</script>

<style scoped>
</style>

