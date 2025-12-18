<template>
  <el-dialog
    :title="detailModel.type == 'add' ? '新增签名扩展映射' : detailModel.type == 'update' ? '编辑签名扩展映射' : '浏览签名扩展映射'"
    :visible="visible"
    @close="close"
    custom-class="signextmap-dialog">
    <el-form
      :model="detailModel"
      :rules="rules"
      ref="detailModel"
      label-width="120px"
      class="signextmap-ruleForm"
      v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="签名内容" prop="signstr">
            <el-input v-model="detailModel.signstr" placeholder="请输入签名内容"
                      :disabled="detailModel.type != 'add'"></el-input>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="发送通道" prop="chnlno">
            <el-select v-model="detailModel.chnlno" :disabled="detailModel.type != 'add'" filterable clearable
                       placeholder="请选择" style="width: 100%;">
              <el-option
                v-for="item in showModel.chnlOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <!-- 新增短信账号 add by sys 20220221 -->
          <el-form-item label="短信账号" prop="custno">
            <el-select v-model="detailModel.custno" :disabled="detailModel.type != 'add'" filterable placeholder="请选择"
                       style="width:100%">
              <el-option
                v-for="item in showModel.custOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="扩展号" prop="extno">
            <el-input v-model="detailModel.extno" placeholder="请输入扩展号"
                      :disabled="detailModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="公司名称" prop="corpnm">
            <el-input v-model="detailModel.corpnm" :disabled="detailModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="状态" prop="state">
            <el-radio-group v-model="detailModel.state" :disabled="detailModel.type == 'readOnly'">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="24">
          <el-form-item label="备注" prop="remark">
            <el-input type="textarea" autosize v-model="detailModel.remark"
                      :disabled="detailModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button
        @click="resetForm('detailModel')"
        v-if="detailModel.type == 'add'"
        :disabled="loading">
        重置
      </el-button>
      <el-button
        type="primary"
        @click="submitForm('detailModel')"
        v-if="detailModel.type != 'readOnly'"
        :disabled="loading">
        保存
      </el-button>
      <el-button
        type="primary"
        @click="detailModel.type = 'update'"
        v-if="detailModel.type == 'readOnly'"
        :disabled="loading">
        编辑
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
  import {getChnlList, getSignextmapInfo, saveInfo} from "@/api/SMSchannel/signextmap";
  import {getCustNoList} from "@/utils/commonRequests";

  export default {
    name: "signextmap-add-or-update-dialog",
    props: ['visible', 'id'],
    watch: {
      async visible(value, oldValue) {
        if (value) {
          this.loading = true

          await this.GetChnlList()
          await this.GetCustNoList()

          this.$nextTick(() => {
            this.$refs.detailModel.resetFields()
          })

          if (this.id != '0') {
            this.detailModel.type = 'readOnly';
            await this.GetInfo(this.id)
          } else {
            this.detailModel.type = 'add';
            this.detailModel.id = '0';
          }

          this.loading = false
        }
      }
    },
    data() {
      return {
        detailModel: {// add by hxl 20191203
          id: '',
          signstr: '',
          chnlno: '',
          extno: '',
          state: '0',
          remark: '',
          type: '',
          custno: '',
          corpnm: '', //新增公司名称 add by hxl 20190709
        },
        showModel: {
          chnlOptions: [],
          custOptions: [],
        },
        rules: {  // add by hxl 20191203
          signstr: [
            {required: true, message: '请输入签名内容', trigger: 'blur'},
            {
              validator: function (rule, value, callback) {
                let length = new  Blob([value],{type: "text/plain"}).size
                if (length == 0) {
                  callback(new Error(rule.message));
                } else if (length > 32 || length < 2) {
                  callback(new Error('请输入2-32位字符,汉字占3位'))
                }
                callback()
              },
              trigger: 'blur'
            }
          ],
          chnlno: [
            {required: true, message: '请选择发送通道', trigger: 'change'}
          ],
          custno: [
            {required: true, message: '请选择短信账号', trigger: 'change'}
          ],
          extno: [
            {required: true, message: '请输入扩展号', trigger: 'blur'},
            {min: 1, max: 20, message: '请输入1~20个字符', trigger: 'blur'}
          ],
          remark: [
            {min: 0, max: 255, message: '请输入1~255个字符', trigger: 'blur'}
          ],
        },
        loading: false
      }
    },
    methods: {
      /* 关闭弹窗事件 */
      close() {
        this.$emit("update:visible", false);
      },
      /* 提交表单 */
      submitForm(formName) {
        this.loading = true
        this.$refs[formName].validate((valid) => {
          if (valid) {
            this.save();
          } else {
            this.$message.error("验证错误");
            return false;
          }
        });
        this.loading = false
      },
      /* 重置form */
      resetForm(formName) {
        this.$refs[formName].resetFields();
      },

      /* 保存 */
      async save() {
        const formData = new FormData
        for (const i in this.detailModel) {
          formData.append(i, this.detailModel[i])
        }
        const res = await saveInfo(formData)
        if (res.rspcode === "00000") {
          this.$message.success('保存成功！'); // 保存提示  add by hxl 20190710
          // setTimeout(() => {
          this.$emit('update:visible', false)
          this.$emit('get-data')
          // },1000)
        }
      },
      /* 获取单条信息 */
      async GetInfo(uid) {
        const formData = new FormData
        formData.append('id', uid)
        const res = await getSignextmapInfo(formData)
        if (res.rspcode === "00000") {
          /* 给Vue的Data赋值 */
          for (let p in this.detailModel) {
            if (res[p]) {
              this.detailModel[p] = res[p];
            }
          }
        }
      },
      // 获取短信账号
      async GetCustNoList() {
        this.showModel.custOptions = []
        const list = await getCustNoList()
        this.showModel.custOptions = list
        this.showModel.custOptions.unshift({'value': '*', 'label': '*-所有账号'})
      },
      /* 获取通道列表 add by hxl 20191203 */
      async GetChnlList() {
        this.showModel.chnlOptions = [{value: '*', label: '*-所有通道'}]
        const formData = new FormData
        formData.append('issignext', 'Y')
        const res = await getChnlList(formData)
        if (res.rspcode === "00000") {
          let data = res.data;
          for (let i = 0; i < data.length; i++) {
            if (data[i].state === "0") {
              this.showModel.chnlOptions.push({
                value: data[i].chnlno,
                label: data[i].chnlno + "-" + data[i].chnlname
              })
            } else {
              this.showModel.chnlOptions.push({
                value: data[i].chnlno,
                label: data[i].chnlno + "-" + data[i].chnlname + "(已停用)"
              })
            }
          }
        }
      },
    }
  }
</script>

<style>
  .signextmap-ruleForm {
    max-height: 50vh;
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
  @media screen and (max-width: 1300px) {
    .signextmap-dialog {
      top: -10%;
      width: 60%;
      /*overflow: auto;*/
    }
  }
</style>
