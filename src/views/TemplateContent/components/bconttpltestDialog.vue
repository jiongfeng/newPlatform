<template>
  <div>
    <el-dialog title="内容测试"
               :visible="visible"
               @close="close"
               :close-on-click-modal="false"
               width="40%"
               top="10vh">
      <el-form :model="formModel"
               ref="formModel"
               label-width="100px"
               :rules="rules">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="归属账号"
                          prop="custno">
              <el-select v-model="formModel.custno"
                         clearable
                         placeholder="请选择"
                         @change="custnoChange">
                <el-option v-for="item in customerListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="短信内容"
                          prop="msgcont">
              <el-input type="textarea"
                        :autosize="{ minRows: 2, maxRows: 5 }"
                        style="width: 100%"
                        v-model="formModel.msgcont"
                        @change="msgcontChange"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="测试结果">
              <div v-show="checkResult.showResult">
                <div>
                  <i class="fa fa-check fa-2x green"
                     style="color: #1ab394"
                     v-if="checkResult.checkTempalteSuccess"></i>
                  <i class="fa fa-times fa-2x red"
                     v-else></i>
                  <label class="control-label">{{
                    checkResult.templateResult
                  }}</label>
                </div>
                <div>
                  <i class="fa fa-check fa-2x green"
                     style="color: #1ab394"
                     v-if="checkResult.checkKeywordSuccess"></i>
                  <i class="fa fa-times fa-2x red"
                     v-else></i>
                  <label class="control-label">{{
                    checkResult.keywordResult
                  }}</label>
                </div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-row style="text-align: right">
          <el-button type="primary"
                     size="mini"
                     @click="submitForm('formModel')">开始测试
          </el-button>
        </el-row> -->
      </el-form>
      <template #footer>
        <el-button type="primary"
                   @click="submitForm('formModel')">开始测试
        </el-button>
        <el-button @click="close">
          关闭
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import { getCustNoList } from "@/utils/commonRequests";
import { testContent, checkkeyword } from "@/api/TemplateContent/bconttpl";

export default {
  name: "bconttpltest-dialog",
  components: {},
  props: {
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
        this.formModel = {
          ...this.formModel,
          custno: "*",
          msgcont: "",
        }
      }
    },
  },
  data () {
    return {
      formModel: {
        custno: "*",
        msgcont: "",
      },
      keywordModel: {
        msgcont: "",
        custno: "*",
        tplno: "",
      },
      checkResult: {
        showResult: false,
        checkTempalteSuccess: false,
        templateResult: "",
        checkKeywordSuccess: false,
        keywordResult: "",
        tplno: "",
      },
      customerListOptions: [],
      rules: {
        msgcont: [
          { required: true, message: "请输入短信内容", trigger: "blur" },
        ],
        custno: [
          { required: true, message: "请选择归属账号", trigger: "change" },
        ],
      },
    };
  },
  async mounted () {
    await this.GetCustNoList();
  },
  methods: {
    close () {
      this.$emit("update:visible", false);
      this.checkResult.showResult = false;
      this.formModel.custno = "*";
      this.formModel.msgcont = "";
      this.keywordModel.msgcont = "";
      this.keywordModel.custno = "*";
      this.keywordModel.tplno = "";
    },
    //获取短信账号列表
    async GetCustNoList () {
      const list = await getCustNoList();
      this.customerListOptions = list;
      this.customerListOptions.unshift({
        value: "*",
        label: "*-所有账号",
      });
    },
    //判断内容是否发生改变
    msgcontChange () {
      this.checkResult.showResult = false;
    },
    //判断内容是否发生改变
    custnoChange () {
      this.checkResult.showResult = false;
    },
    //测试
    async submitForm (formname) {
      this.$refs[formname].validate((valid) => {
        if (valid) {
          this.testContent();
        } else {
          this.$message.error("验证错误");
          return false;
        }
      });
    },
    //内容测试
    async testContent () {
      let params = {};
      params.custno = this.formModel.custno;
      params.msgcont = this.formModel.msgcont;
      const res = await testContent(params);
      this.checkResult.showResult = true;
      if (res.rspcode == "00000") {
        this.checkResult.checkTempalteSuccess = true;
        this.checkResult.templateResult =
          "模板检查通过，匹配模板ID：" + res.tplno;
        this.keywordModel.tplno = res.tplno;
      } else {
        this.checkResult.checkTempalteSuccess = false;
        this.checkResult.templateResult = "模板检查失败，" + res.rspmsg;
        this.keywordModel.tplno = "";
      }
      this.keywordModel.msgcont = this.formModel.msgcont;
      this.keywordModel.custno = this.formModel.custno;
      const rsp = await checkkeyword(paramsToFormData(this.keywordModel));
      this.checkResult.showResult = true;
      if (rsp.rspcode == "00000") {
        this.checkResult.checkKeywordSuccess = true;
        this.checkResult.keywordResult = "敏感词检查通过";
      } else {
        this.checkResult.checkKeywordSuccess = false;
        this.checkResult.keywordResult = rsp.rspmsg;
      }
    },
  },
};
</script>