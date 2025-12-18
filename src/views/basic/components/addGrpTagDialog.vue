<template>
  <el-dialog
    :title="formModel.type == 'add'? '新增敏感词组标签': formModel.type == 'update'? '编辑敏感词组标签': '浏览敏感词组标签'"
    :visible="visible"
    width="40%"
    top="15vh"
    @close="close"
  >
    <el-form
      :model="formModel"
      :rules="rules"
      ref="formModel"
      label-width="100px"
    >
      <el-row>
        <el-form-item label="编号" prop="tagcd">
          <el-input
            v-model="formModel.tagcd"
            placeholder="请输入0~3个由字母和数字组成的编号"
            style="width:60%"
            :disabled="formModel.type != 'add'"
          ></el-input>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label="名称" prop="tagname">
          <el-input v-model="formModel.tagname" :disabled="formModel.type == 'readOnly'"></el-input>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label="状态" prop="state">
          <el-radio-group v-model="formModel.state" :disabled="formModel.type == 'readOnly'">
            <el-radio label="0">启用</el-radio>
            <el-radio label="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-row>
    </el-form>
    <template #footer>
      <el-button
        @click="resetForm('formModel')"
        v-if="formModel.type == 'add'"
        :disabled="showModel.loading"
      >
        重置
      </el-button>
      <el-button
        type="primary"
        @click="submitForm('formModel')"
        v-if="formModel.type != 'readOnly'"
        :disabled="showModel.loading"
      >
        保存
      </el-button>
      <el-button
        type="primary"
        @click="formModel.type = 'update'"
        v-if="formModel.type == 'readOnly'"
        :disabled="showModel.loading"
      >
        编辑
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
  import {getAddKwtag, getDtailTag, getUpdateTag} from "@/api/bkeyword";
  import {paramsToFormData} from "@/utils/tools";
  import {addIntfConf, getDetail, updateIntfConf} from "@/api/basicSetting";

  export default {
    name: "addGrpTag-dialog",
    props: ['visible', 'id'],
    watch: {
      async visible(value, oldValue) {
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
    data(){
      return {
        //内层新增/修改（敏感词分组标签）dialog信息
        formModel: {
          tagcd: '',
          state: '0',
          tagname: '',
          type: '',
        },
        showModel: {
          loading: false
        },
        rules: {
          tagcd: [
            {required: true, message: '请输入编号', trigger: 'blur'},
            {min: 0, max: 3, message: '请输入0~3个字符', trigger: 'blur'},
            {pattern: /^(?![a-zA-Z]+$)(?!\d*$)[A-Za-z0-9]+$/, message: '必须由字母和数字组成', trigger: 'blur'}
          ],
          tagname: [
            {required: true, message: '请输入名称', trigger: 'blur'},
            {min: 0, max: 64, message: '请输入0~64个字符', trigger: 'blur'},
          ],
        }
      }
    },
    methods:{
      /* 关闭弹窗事件 */
      close() {
        this.$emit("update:visible", false);
      },
      //重置
      resetForm(formName) {
        this.$refs[formName].resetFields();
      },
      // 敏感词分组标签修改
      submitForm(formName) {
        this.$refs[formName].validate((valid) => {
          if (valid) {
            if( this.id == "0") {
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
      async addInfo() {
        const res = await getAddKwtag(paramsToFormData(this.formModel))
        if(res.rspcode==="00000"){
          this.$message.success('保存成功')
          this.$emit("update:visible", false);
          this.$emit("get-data");
        }
      },
      async updateInfo() {
        const res = await getUpdateTag(paramsToFormData(this.formModel))
        if (res.rspcode === "00000") {
          this.$message.success('保存成功')
          this.$emit("update:visible", false);
          this.$emit("get-data");
        }
      },
      async getInfo(uid) {
        const res = await getDtailTag(paramsToFormData({tagcd: uid}))
        if(res.rspcode==="00000"){
          /* 给Vue的Data赋值 */
          for(let p in this.formModel){
            if(res[p]){
              this.formModel[p]= res[p];
            }
          }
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
