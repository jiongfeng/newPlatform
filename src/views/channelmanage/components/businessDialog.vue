<template>
  <el-dialog :title="formModel.type == 'add'? '新增业务渠道代码': formModel.type == 'update'? '编辑业务渠道代码': '浏览业务渠道代码'"
             :visible="visible"
             width="40%"
             top="15vh"
             :close-on-click-modal="false"
             @close="close">
    <el-form :model="formModel"
             :rules="rules"
             ref="formModel"
             v-loading="showModel.loading"
             label-width="120px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="业务渠道代码"
                        prop="bcode">
            <el-input :disabled="formModel.type !== 'add'"
                      size="small"
                      v-model="formModel.bcode"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="渠道名称"
                        prop="bcodenm">
            <el-input v-model="formModel.bcodenm"
                      size="small"
                      :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="状态"
                        prop="state">
            <el-radio-group v-model="formModel.state"
                            :disabled="formModel.type == 'readOnly'">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注"
                        prop="remark"
                        style="width: 100%;">
            <el-input type="textarea"
                      size="small"
                      :disabled="formModel.type == 'readOnly'"
                      v-model="formModel.remark"></el-input>
          </el-form-item>
        </el-col>

      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="resetForm('formModel')"
                 v-if="formModel.type == 'add'"
                 :disabled="showModel.loading">
        重置
      </el-button>
      <el-button type="primary"
                 @click="submitForm('formModel')"
                 v-if="formModel.type != 'readOnly'"
                 :disabled="showModel.loading">
        保存
      </el-button>
      <el-button type="primary"
                 @click="formModel.type = 'update'"
                 v-if="formModel.type == 'readOnly'"
                 :disabled="showModel.loading">
        编辑
      </el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { addInfo, getdetail, updateInfo } from "@/api/Busscode"

export default {
  name: "business-dialog",
  props: ['visible', 'id'],
  watch: {
    async visible (value, oldValue) {
      if (value) {
        this.$nextTick(() => {
          this.resetForm('formModel')
        })
        if (this.id != "0") {
          this.formModel.type = "readOnly";
          await this.getInfo(this.id)
        } else {
          this.formModel.type = "add";
        }
      }
    }
  },
  data () {
    return {
      //内层新增/修改（敏感词分组标签）dialog信息
      formModel: {
        bcode: "",
        bcodenm: "",
        state: "0",
        remark: "",
        type: ""
      },
      showModel: {
        loading: false
      },
      rules: {
        bcode: [
          { required: true, message: '业务渠道代码不能为空', trigger: 'blur' },
          { min: 1, max: 10, message: '请输入1~10个字符', trigger: 'blur' },
          { pattern: /^[A-Za-z0-9]+$/, message: '仅支持数字和字母', trigger: 'blur' }
        ],
        bcodenm: [
          { required: true, message: '业务渠道代码不能为空', trigger: 'blur' },
          { min: 1, max: 10, message: '请输入1~10个字符', trigger: 'blur' },
        ],
        remark: [
          { min: 1, max: 60, message: '请输入1~60个字符', trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    //重置
    resetForm (formName) {
      this.$refs[formName].resetFields();
    },
    //保存 
    submitForm (formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if (this.id == "0") {
            this.addInfo();
          } else {
            this.updateInfo();
          }
        } else {
          this.$message.error('验证错误')
          return false;
        }
      });
    },
    //新增
    async addInfo () {
      let params = {}
      params.bcode = this.formModel.bcode
      params.bcodenm = this.formModel.bcodenm
      params.state = this.formModel.state
      params.remark = this.formModel.remark
      params.type = this.formModel.type

      const res = await addInfo(params)
      if (res.rspcode === "00000") {
        this.$message.success('保存成功')
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    //更新
    async updateInfo () {
      let params = {}
      params.bcode = this.formModel.bcode
      params.bcodenm = this.formModel.bcodenm
      params.state = this.formModel.state
      params.remark = this.formModel.remark
      params.type = this.formModel.type
      const res = await updateInfo(params)
      if (res.rspcode === "00000") {
        this.$message.success('保存成功')
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    async getInfo (uid) {
      this.showModel.loading = true
      const res = await getdetail({ bcode: uid })
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        for (let p in this.formModel) {
          if (res[p]) {
            this.formModel[p] = res[p];
          }
        }
      }
      this.showModel.loading = false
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
