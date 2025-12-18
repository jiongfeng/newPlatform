<template>
  <div>
    <el-dialog title="批量短信详情"
               :visible="visible"
               @close="close"
               top="5vh"
               :close-on-click-modal="false"
               width="60%">
      <el-form label-width="100px"
               :model="formModel"
               v-loading="loading"
               ref="formModel">
        <el-row :gutter="20">
          <!-- <el-col :span="12">
            <el-form-item label="发送账号" prop="custno">
              <el-select v-model="formModel.custno" disabled style="width: 80%">
                <el-option
                  v-for="item in showModel.custList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <el-form-item label="发送机构"
                          prop="branch">
              <el-select v-model="formModel.branch"
                         disabled
                         style="width: 80%">
                <el-option v-for="item in showModel.custList"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="批次号">
              <el-input disabled
                        style="width: 80%"
                        v-model="formModel.batno"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="信息产品"
                          prop="prdtid">
              <el-select v-model="formModel.prdtid"
                         disabled
                         style="width: 80%">
                <el-option v-for="item in showModel.prdtTypeOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上传的文件"
                          prop="upfile">
              <span><i class="fa fa-file-excel-o green"></i></span>
              <!-- <a style="font-style: italic"
                 :href="showModel.linkfile">
                点此链接可下载</a> -->
              <a href="#"
                 @click="downloadfile"
                 style="font-style:italic"
                 v-model="formModel.upfile">
                <i aria-hidden="true"
                   class="fa fa-sticky-note-o green"></i>
                点此链接可下载
              </a>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="短信内容"
                          prop="content">
              <el-input type="textarea"
                        :rows="4"
                        placeholder="【签名】信息内容"
                        v-model="formModel.content"
                        disabled
                        v-if="formModel.status != '1'"
                        style="width: 92%">
              </el-input>
              <el-input type="textarea"
                        :rows="4"
                        placeholder="【签名】信息内容"
                        v-model="formModel.content"
                        v-else-if="(formModel.status = '1')"
                        style="width: 92%">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="成功发送数"
                          prop="succcnt">
              <el-input v-model="formModel.succcnt"
                        disabled
                        style="width: 80%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="号码总数量"
                          prop="ttlcnt">
              <el-input v-model="formModel.ttlcnt"
                        disabled
                        style="width: 80%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="创建时间"
                          prop="cretime">
              <el-input v-model="formModel.cretime"
                        disabled
                        style="width: 80%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最后更新时间"
                          prop="lasttime">
              <el-input v-model="formModel.lasttime"
                        disabled
                        style="width: 80%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="状态"
                          prop="state">
              <el-radio-group v-model="formModel.status"
                              disabled>
                <el-radio label="0">待提交</el-radio>
                <el-radio label="1">暂停</el-radio>
                <el-radio label="3">处理中</el-radio>
                <el-radio label="9">提交成功</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input type="textarea"
                        v-model="formModel.remark"
                        style="width: 92%">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item style="width: 93%">
              <el-button type="danger"
                         @click="checkKeyword">敏感词检查</el-button>
              <el-button type="primary"
                         @click="saveBatSms">保存</el-button>
                      <el-button @click="close"
                         style="float: right;">
                          关闭
                        </el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { getPrdtList, getBatSmsDtl, checkKeyword, updateBatSms, fileExists } from "@/api/smssending.js";
import { use_image_url, use_base_url } from "@/utils/url";
import {
  paramsToFormData
} from "@/utils/tools";
import {
  getCommonEntpNoLst
} from "@/api/commonApi";

export default {
  name: "sndbatsmsdtl-Dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    batno: {
      type: String,
      default () {
        return "0";
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.formModel = {
          ...this.formModel,
          custno: "",
          batno: "",
          prdtid: "",
          upfile: "",
          content: "",
          status: "",
          succcnt: "",
          ttlcnt: "",
          cretime: "",
          lasttime: "",
          branch: "", //发送机构 add by zhy 20230712
        },
          await this.getCommonEntpNoLst()
        await this.getPrdtList();
        await this.getBatSmsDtl(this.batno);
      }
    },
  },
  computed: {},
  data () {
    return {
      formModel: {
        custno: "",
        batno: "",
        prdtid: "",
        upfile: "",
        content: "",
        status: "",
        succcnt: "",
        ttlcnt: "",
        cretime: "",
        lasttime: "",
        branch: "", //发送机构 add by zhy 20230712
        remark: ""
      },
      showModel: {
        custList: [],
        prdtTypeOptions: [],
        linkfile: "",
      },
      loading: false
    };
  },
  mounted () {
    // this.getCustList();
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    /* 获取短信账号列表 */
    // async getCustList () {
    //   let list = [];
    //   const res = await getCustList();
    //   if (res.rspcode !== "00000") {
    //     return list;
    //   }
    //   const data = res.data;
    //   for (let i = 0; i < data.length; i++) {
    //     list.push({
    //       value: data[i].custno,
    //       label: data[i].custno + "-" + data[i].custname,
    //     });
    //   }
    //   this.showModel.custList = list;
    //   return list;
    // },
    // 获取机构列表 add by zhy 20230712
    async getCommonEntpNoLst () {
      await getCommonEntpNoLst()
        .then(async (res) => {
          for (let i = 0; i < res.data.length; i++) {
            this.showModel.custList.push({
              value: res.data[i].entpid,
              label: `${res.data[i].entpid} - ${res.data[i].entpname}`,
            });
          }
        })
    },
    /* 获取产品列表 */
    async getPrdtList () {
      let list = [];
      let params = {};
      const res = await getPrdtList(params);
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      for (let i = 0; i < data.length; i++) {
        list.push({
          value: data[i].prdtid,
          label: data[i].prdtid + "-" + data[i].prdtname,
        });
      }
      this.showModel.prdtTypeOptions = list;
      return list;
    },
    /* 获取批量短信详情 */
    async getBatSmsDtl () {
      this.loading = true
      const res = await getBatSmsDtl({ batno: this.batno });
      if (res.rspcode == "00000") {
        /* 给Vue的Data赋值 */
        for (let p in this.formModel) {
          if (res[p]) {
            this.formModel[p] = res[p];
          }
        }
        this.formModel.branch = res.branch
        this.showModel.linkfile = use_image_url + this.formModel.upfile;
        this.formModel.remark = res.remark
        this.loading = false
      }
    },
    /* 敏感词检查 */
    async checkKeyword () {
      if (!this.formModel.custno) {
        this.$message.error("未选择用户");
        return;
      }
      if (!this.formModel.content) {
        this.$message.error("请输入短信内容");
        return;
      }
      let params = {};
      params.custno = this.formModel.custno;
      params.msgcont = this.formModel.content;
      const res = await checkKeyword(params);
      if (res.rspcode == "00000") {
        this.$message.success("敏感词检查通过");
      }
      //  else {
      //   this.$message.error(res.rspmsg);
      // };
    },
    /* 保存批量短信详情 */
    async saveBatSms () {
      if (!this.formModel.content) {
        this.$message.error("请输入短信内容")
        return;
      }
      let params = {};
      for (let p in this.formModel) {
        params[p] = this.formModel[p];
      }
      const res = await updateBatSms(params);
      if (res.rspcode == "00000") {
        this.$message.success("保存成功");
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
      //  else {
      //   this.$message.error(res.rspmsg);
      // }
    },
    //文件下载 add by syb 20210903
    downloadfile () {
      let params = {}
      params.filename = '/' + this.formModel.upfile
      fileExists(paramsToFormData(params)).then(res => {
        if (res.state == "0") {
          window.location.href = use_base_url + '/' + this.formModel.upfile;
        } else {
          this.$message.error("文件不存在！");
        }
      })
    },
  },
};
</script>

<style scoped>
</style>