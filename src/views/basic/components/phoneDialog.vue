<template>
  <el-dialog :title="detailModel.type == 'add'? '新增号码归属地': detailModel.type == 'update'? '编辑号码归属地': '浏览号码归属地'"
             :visible="visible"
             top="15vh"
             :close-on-click-modal="false"
             @close="close">
    <el-form :model="detailModel"
             :rules="rules"
             class="addphone"
             ref="detailModel"
             v-loading="showModel.loading"
             label-width="120px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="手机号前缀"
                        prop="prenum">
            <el-input @blur="prenumBlur"
                      v-if="detailModel.type=='add'"
                      v-model="detailModel.prenum"></el-input>
            <el-input disabled
                      v-else
                      v-model="detailModel.prenum"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="前缀长度"
                        prop="prelen">
            <el-input disabled
                      v-model="detailModel.prelen"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="省份"
                        prop="province">
            <el-select v-model="detailModel.province"
                       placeholder="请选择"
                       clearable
                       filterable
                       :disabled="detailModel.type == 'readOnly'">
              <el-option v-for="item in showModel.provinceOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="区域"
                        prop="area">
            <el-input v-model="detailModel.area"
                      :disabled="detailModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="运营商"
                        prop="teletp">
            <el-select v-model="detailModel.teletp"
                       placeholder="请选择"
                       clearable
                       filterable
                       :disabled="detailModel.type == 'readOnly'">
              <el-option v-for="item in showModel.teletpOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态"
                        prop="state">
            <el-radio-group v-model="detailModel.state"
                            :disabled="detailModel.type == 'readOnly'">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注"
                        prop="remark">
            <el-input type="textarea"
                      :disabled="detailModel.type == 'readOnly'"
                      v-model="detailModel.remark"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="resetForm('detailModel')"
                 v-if="detailModel.type == 'add'"
                 :disabled="showModel.loading">
        重置
      </el-button>
      <el-button type="primary"
                 @click="submitForm('detailModel')"
                 v-if="detailModel.type != 'readOnly'"
                 :disabled="showModel.loading">
        保存
      </el-button>
      <el-button type="primary"
                 @click="detailModel.type = 'update'"
                 v-if="detailModel.type == 'readOnly'"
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
import { paramsToFormData } from "@/utils/tools";
import { addPhoneArea, detailPhoneArea, getProvinceLst, updatePhoneArea } from "@/api/basicSetting";

export default {
  name: "phone-dialog",
  props: ['visible', 'id'],
  watch: {
    async visible (value, oldValue) {
      if (value) {
        this.getProvince()
        this.$nextTick(() => {
          this.resetForm('detailModel')
        })
        if (this.id != "0") {
          this.detailModel.type = "readOnly";
          await this.getInfo(this.id)
        } else {
          this.detailModel.type = "add";
        }
      }
    }
  },
  data () {
    return {
      //表单信息
      detailModel: {
        prenum: '',
        prelen: '', // 默认送前缀为7 add by hxl 20191202
        province: '',
        area: '',
        teletp: '1',
        state: '0',
        remark: '',
        type: ''
      },
      showModel: {
        provinceOptions: [],
        teletpOptions: [
          { value: '1', label: '移动' },
          { value: '2', label: '联通' },
          { value: '3', label: '电信' }
        ],
        loading: false
      },
      //表单验证规则
      rules: {
        prenum: [
          { required: true, message: '请输入手机号前七位', trigger: 'blur' },
          { min: 6, max: 8, message: '请输入6~8个字符', trigger: 'blur' }, // 限制前缀为7 mod by hxl 20191202
          { pattern: /^[0-9]*$/, message: '必须为数字', trigger: 'blur' },
          // {validator:this.validatePhone, trigger: 'blur'}
        ],
        // 运营商为空时保存增加提示 add by czd 2020/5/15
        teletp: [
          { required: true, message: '请选择运营商', trigger: 'change' }
        ],
        area: [
          { required: true, message: '请输入城市', trigger: 'blur' },
          { min: 0, max: 24, message: '请输入1~24个字符', trigger: 'blur' }
        ],
        province: [
          { required: true, message: '请选择省份', trigger: 'change' }
        ],
        remark: [
          { min: 0, max: 80, message: '请输入1~80个字符', trigger: 'blur' }
        ]
      },
    }
  },
  methods: {
    //重置
    resetForm (formName) {
      this.$refs[formName].resetFields();
    },
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    //保存表单验证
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
    async addInfo () {
      const res = await addPhoneArea(paramsToFormData(this.detailModel))
      if (res.rspcode === "00000") {
        this.$message.success('保存成功')
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    async updateInfo () {
      const res = await updatePhoneArea(paramsToFormData(this.detailModel))
      if (res.rspcode === "00000") {
        this.$message.success('保存成功')
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    async getInfo (uid) {
      this.showModel.loading = true
      const res = await detailPhoneArea(paramsToFormData({ prenum: uid }))
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        for (let p in this.detailModel) {
          if (res[p]) {
            this.detailModel[p] = res[p];
          }
        }
      }
      this.showModel.loading = false
    },
    //省份
    async getProvince () {
      this.showModel.provinceOptions = []
      let data = new FormData()
      const province = await getProvinceLst(data)
      for (let i = 0; i < province.data.length; i++) {
        this.showModel.provinceOptions.push({
          label: `${province.data[i].code} - ${province.data[i].name}`,
          value: province.data[i].code
        })
      }
    },
    // 号码前缀失去焦点事件（计算长度） add by zhy 20230712
    prenumBlur (event) {
      var value = event.target.value;
      this.detailModel.prelen = value.length;
    },
  }
}
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
</style>