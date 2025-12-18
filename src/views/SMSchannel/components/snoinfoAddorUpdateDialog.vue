<template>
  <el-dialog
    :title="formModel.type == 'add' ? '新增上行短信路由' : formModel.type == 'update' ? '编辑上行短信路由' : '浏览上行短信路由'"
    :visible="visible"
    @close="close"
    custom-class="snoinfo-dialog">
    <el-form
      :model="formModel"
      :rules="rules"
      ref="formModel"
      label-width="120px"
      class="snoinfo-ruleForm"
      v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="服务号" prop="servno" required>
            <!-- 服务号改为可修改 edit by sys 20210518 -->
            <el-input v-model="formModel.servno" placeholder="请输入服务号" @input="servnoInput" :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="服务号长度" prop="servlen">
            <el-input v-model="formModel.servlen" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="服务号名称" prop="servname">
            <el-input v-model="formModel.servname" placeholder="请输入服务号名称" :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="通道号" prop="chnlno">
            <el-select v-model="formModel.chnlno" filterable placeholder="请选择" @change="chnlChange" :disabled="formModel.type == 'readOnly'" style="width: 100%">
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
          <el-form-item label="独占账号" prop="custno">
            <el-select v-model="formModel.custno" filterable clearable placeholder="" :disabled="formModel.type == 'readOnly'" style="width: 100%">
              <el-option
                v-for="item in showModel.customerOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="状态" prop="state">
            <el-radio-group v-model="formModel.state" :disabled="formModel.type == 'readOnly'">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注" prop="remark">
            <el-input type="textarea" v-model="formModel.remark" :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button
        @click="resetForm('formModel')"
        v-if="formModel.type=='add'"
        :disabled="loading">
        重置
      </el-button>
      <el-button
        type="primary"
        @click="submitForm('formModel')"
        v-if="formModel.type!='readOnly'"
        :disabled="loading">
        保存
      </el-button>
      <el-button
        type="primary"
        @click="formModel.type = 'update'"
        v-if="formModel.type=='readOnly'"
        :disabled="loading">
        编辑
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
  import {addinfo, getCustomerList, getinfo, getlist, updateinfo} from "@/api/SMSchannel/snoinfo";

  export default {
    name: "snoinfo-add-or-update-dialog",
    props: ['visible', 'id'],
    watch: {
      async visible(value, oldValue) {
        if (value) {
          await this.GetCustomerList()
          await this.getChnlList()

          this.$nextTick(() => {
            this.$refs.formModel.resetFields()
          })

          if (this.id != '0') {
            this.formModel.type = 'readOnly'
            await this.getInfo(this.id)
          } else {
            this.formModel.type = 'add'
          }
        }
      }
    },
    data() {
      return {
        formModel: {
          servno: '',
          servname: '',
          servlen: '0',
          custno: '',
          chnlno: ['*'],
          state: '0',
          remark: '',
          type: '',
          id: '0'
        },
        showModel: {
          customerOptions: [],
          chnlOptions: []
        },
        rules: {
          servno: [
            {required: true, message: '请输入服务号', trigger: 'blur'},
            {min: 0, max: 20, message: '请输入1~20个字符', trigger: 'blur'},
            {pattern: /^[0-9\*{1}]*$/, message: '必须为数字或*号', trigger: 'blur'},
          ],
          servname: [
            {required: true, message: '请输入服务号名称', trigger: 'blur'},
            {min: 0, max: 64, message: '请输入1~64个字符', trigger: 'blur'}
          ],
          chnlno: [
            {required: true, message: '请选择通道', trigger: 'blur'},
          ],
          remark: [
            {min: 0, max: 255, message: '请输入1~255个字符', trigger: 'blur'}
          ]
        },
        loading: false
      }
    },
    methods: {
      /* 关闭弹窗事件 */
      close() {
        this.$emit("update:visible", false);
      },
      /* 通道变化 */
      chnlChange(data) {
        let index = data.indexOf('*')         //找出“*”所在的索引
        if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
          this.formModel.chnlno = ["*"];
        }
      },
      // 服务号值改变事件
      servnoInput(value) {
        this.formModel.servlen = value.length;
      },
      /* 获取单条信息 */
      async getInfo(uid) {
        this.loading = true
        const formData = new FormData
        formData.append('id', uid)
        const res = await getinfo(formData)
        if (res.rspcode === "00000") {
          /* 给Vue的Data赋值 */
          for (let p in this.formModel) {
            if (res[p]) {
              this.formModel[p] = res[p];
            }
          }
          this.loading = false
          // vm.formModel.chnlno = res.chnlno.commTrim().split(',');
        } else {
          this.loading = false
        }
      },
      /* 提交表单 */
      submitForm(formName) {
        let that = this
        that.loading = true
        if (this.formModel.servno == '*' && this.formModel.chnlno == '*') {
          this.$message.error("服务号和通道编号不可都为 * ");
          return false;
        }
        this.$refs[formName].validate(function (valid) {
          if (valid) {
            /* 保存前将多选控件的值从数组转化成字符串 */
            // that.formModel.chnlno = that.formModel.chnlno.join('');

            if (that.formModel.type == 'add') {
              that.addInfo();
            } else {
              that.updateInfo();
            }
          } else {
            that.$message.error("验证错误");
            return false;
          }
        });
        that.loading = false
      },

      /* 重置form */
      resetForm(formName) {
        this.$refs[formName].resetFields();
      },

      /* 新增信息 */
      async addInfo() {
        const formData = new FormData
        for (const i in this.formModel) {
          formData.append(i, this.formModel[i])
        }
        const res = await addinfo(formData)
        if (res.rspcode === "00000") {
          this.$message.success('保存成功');
          this.$emit('update:visible', false)
          this.$emit('get-data')
          // this.mo_dialog = false
          // await this.getTable();
        }
      },

      /* 更新信息 */
      async updateInfo() {
        const formData = new FormData
        for (const i in this.formModel) {
          formData.append(i, this.formModel[i])
        }
        const res = await updateinfo(formData)
        if (res.rspcode === "00000") {
          this.$message.success('保存成功');
          this.$emit('update:visible', false)
          this.$emit('get-data')
          // this.mo_dialog = false
          // await this.getTable();
        }
      },
      /* 获取客户列表 */
      async GetCustomerList() {
        this.showModel.customerOptions = []
        const res = await getCustomerList()
        if (res.rspcode === '00000') {
          for (let i = 0; i < res.data.length; i++) {
            this.showModel.customerOptions.push({
              value: res.data[i].custno,
              label: res.data[i].custno + '-' + res.data[i].custname
            });
          }
        }
      },

      /* 获取通道列表 */
      async getChnlList() {
        this.showModel.chnlOptions = []
        this.showModel.chnlOptions.push({value: '*', label: '*-所有通道'})
        const res = await getlist()
        if (res.rspcode === "00000") {
          let data = res.data;
          for (let i = 0; i < data.length; i++) {
            if (data[i].state === "0") {
              this.showModel.chnlOptions.push({
                value: data[i].chnlno,
                label: data[i].chnlno + "-" + data[i].chnlname
              });
            } else {
              this.showModel.chnlOptions.push({
                value: data[i].chnlno,
                label: data[i].chnlno + "-" + data[i].chnlname + "(已停用)"
              });
            }
          }
        }
      },
    }
  }
</script>

<style>
  @media screen and (max-width: 1300px) {
    .snoinfo-dialog {
      top: -10%;
      width: 65%;
    }
    .snoinfo-ruleForm {
      height: 55vh;
      overflow: hidden;
      overflow-y: auto;
    }
  }
</style>

