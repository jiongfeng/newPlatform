<template>
  <el-dialog title="敏感词检查"
             :visible="visible"
             width="30%"
             top="15vh"
             :close-on-click-modal="false"
             @close="close">
    <el-form :model="formModel"
             :rules="rules"
             ref="formModel"
             label-width="100px"
             class="intfconf-ruleForm">
      <el-row>
        <el-form-item label="发送账号"
                      prop="custno">
          <el-select v-model="formModel.custno"
                     placeholder="请选择"
                     clearable
                     filterable>
            <el-option v-for="item in showModel.customerListOptions"
                       :key="item.value"
                       :label="item.label"
                       :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label="短信内容"
                      prop="msgcont">
          <el-input type="textarea"
                    v-model="formModel.msgcont"></el-input>
        </el-form-item>
      </el-row>
    </el-form>
    <template #footer>
      <el-button type="primary"
                 @click="submitForm('formModel')"
                 :disabled="showModel.loading">
        检查
      </el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import { getCheckkeyword, getUserList } from "@/api/bkeyword";

export default {
  name: "check-dialog",
  props: ['visible', 'bkCheck'],
  watch: {
    visible (value, oldValue) {
      this.checkVisible = value
      if (value) {
        this.$nextTick(() => {
          this.resetForm('formModel')
        })
        this.getCustNoLst()
      }
    }
  },

  data () {
    return {
      formModel: {
        custno: '',
        msgcont: '',
        taglist: '',// 敏感词分组标签 add by hxl 20190822
        regexpr: ''// 正则表达式 add by hxl 20190822
      },
      showModel: {
        loading: false,
        customerListOptions: [],//敏感词检查里的发送账号
      },
      //敏感词检查表单规则
      rules: {
        custno: [
          { required: true, message: '请选择机构', trigger: 'change' }
        ],
        msgcont: [
          { required: true, message: '请输入短信内容', trigger: 'blur' }
        ],
      },
    }
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    // 重置表单
    resetForm (formName) {
      this.$refs[formName].resetFields();
    },
    // 提交账号信息表单
    submitForm (formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.checkKeyword()
        } else {
          this.$message.error("验证错误");
          return false;
        }
      })
    },
    async checkKeyword () {
      const res = await getCheckkeyword(paramsToFormData(this.formModel))
      if (res.rspcode === "00000") {
        this.$message.success('敏感词检查通过')
      }
    },
    //发送账号列表
    async getCustNoLst () {
      this.showModel.customerListOptions = []
      let data = new FormData()
      const custNoLst = await getUserList(data)
      for (let i = 0; i < custNoLst.data.length; i++) {
        this.showModel.customerListOptions.push({
          label: custNoLst.data[i].custno + '-' + custNoLst.data[i].custname,
          value: custNoLst.data[i].custno
        })
      }
    }
  }
}
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
</style>
