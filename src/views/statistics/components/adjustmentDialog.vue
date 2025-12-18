<template>
  <el-dialog title="计费调整"
             :visible="visible"
             top="5vh"
             :close-on-click-modal="false"
             width="40%"
             @close="close">
    <el-form :model="formFeeModel"
             ref="formFeeModel"
             class="showform"
             :rules="rules"
             label-width="100px">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="调整月份"
                        style="padding-bottom:10px"
                        prop="date">
            <el-date-picker v-model="formFeeModel.date"
                            type="month"
                            style="width:60%;"
                            size="small"
                            placeholder="请选择月份">
            </el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter=24>
        <el-col :span="24">
          <el-form-item label="调整通道"
                        prop="chnlno">
            <el-select clearable
                       filterable
                       size="small"
                       style="width:60%;"
                       placeholder="请选择"
                       v-model="formFeeModel.chnlno">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in channelListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="调整类型"
                        prop="datepick">
            <el-radio-group v-model="formFeeModel.datepick">
              <el-radio label="0">增加</el-radio>
              <el-radio label="1">减少</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="条数"
                        prop="count">
            <el-input style="width:60%;"
                      size="small"
                      v-model="formFeeModel.count"
                      placeholder="请输入总行调整的条数"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button type="primary"
                 @click="submitDelForm('formFeeModel')">
        确认调整
      </el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import { getChnlNoLst } from "@/api/commonApi";
import { intfconfSave } from "@/api/statistics";
export default {
  name: "adjustment-dialog",
  props: ['msgId', 'visible', 'content'],
  watch: {
    visible (value, oldValue) {
      if (value) {
        this.$nextTick(() => {
          this.resetForm('formFeeModel')
        })
        this.GetChnlNoLsts()
      }
    }
  },
  data () {
    let that = this
    return {
      formFeeModel: {
        count: '',
        datepick: '0',
        chnlno: '',
        date: ''
      },
      selectedMonth: '',
      channelListOptions: [],
      rules: {
        count: [
          { required: true, message: '请输入总行调整的条数', trigger: 'blur' },
          { pattern: /^[1-9]\d*$/, message: '请输入正整数', trigger: 'blur' }
        ],
        date: [
          { required: true, message: '请选择调整月份', trigger: 'change' },
          {
            // 表单验证放这里 add by sys 20220608
            validator: function (rule, value, callback) {
              // 1、必填
              if (!value) {
                callback(new Error('请选择调整月份'));
                return;
              }
              // 2、调整月份需小于当前月份！；每月的前三日无法调整上一月的数据！
              var date = value.format("yyyyMM");
              var year = value.getFullYear();
              var Month = date.slice(4, 5) == 0 ? date.slice(5, 6) : date.slice(4, 6);
              var dateNow = new Date();
              var nowMonth = dateNow.getMonth() + 1;
              var nowday = dateNow.getDate();
              var nowyear = dateNow.getFullYear();
              if (year == nowyear) {
                if (that.selectedMonth >= nowMonth) {
                  callback(new Error('调整月份需小于当前月份！'));
                  return;
                }
                if (this.selectedMonth == nowMonth - 1) {
                  if (nowday == 1 || nowday == 2 || nowday == 3) {
                    callback(new Error('每月的前三日无法调整上一月的数据！'));
                    return;
                  }
                }
              } else if (Number(year) > nowyear) {
                callback(new Error('调整月份需小于当前月份！'));
                return;
              }
              callback();
            }, trigger: 'change'
          }
        ],
        chnlno: [
          { required: true, message: '请选择通道', trigger: 'blur' },
        ],
      }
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
    formatDateTime (strDate) {
      if (strDate) {
        return strDate.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$1-$2-$3 $4:$5:$6.$7");
      }
      return strDate;
    },
    // 获取通道列表 add by zhy 20230712
    async GetChnlNoLsts () {
      let list = [];
      const res = await getChnlNoLst();
      if (res.rspcode === "00000") {
        for (let i = 0; i < res.data.length; i++) {
          list.push({
            value: res.data[i].chnlno,
            label: res.data[i].chnlno + "-" + res.data[i].chnlname,
          });
        }
        this.channelListOptions = list;
      }
    },
    // 计费调整弹框“确认调整”按钮点击
    submitDelForm (formName) {
      var that = this;
      this.$refs[formName].validate(function (valid) {
        if (valid) {
          let params = {}
          params.count = that.formFeeModel.count
          params.datepick = that.formFeeModel.datepick
          params.date = that.timeformatter(that.formFeeModel.date)
          params.chnlno = that.formFeeModel.chnlno
          intfconfSave(paramsToFormData(params)).then(res => {
            if (res.rspcode === "00000") {
              that.$message.success("调整成功！");
              that.$emit("update:visible", false);
            } else {
              /* 弹出框提示错误 */
              // that.$message.error(res.rspmsg);
            }
          })
        } else {
          /* 测试 */
          that.$message.error("验证错误");
          return false;
        }
      });
    },
    timeformatter (date) {
      const year = date.getFullYear(); // 获取年份，结果为 2023
      const month = (date.getMonth() + 1).toString().padStart(2, '0'); // 获取月份，结果为 01，需要进行补齐操作
      const formattedDate = `${year}-${month}`;
      return formattedDate;
    },
  }
}
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
}

>>> .el-divider--horizontal {
  margin: 10px;
}

/* disabled的输入框样式 */
>>> .el-input.is-disabled .el-input__inner,
>>> .el-textarea.is-disabled .el-textarea__inner {
  color: #303133 !important;
  cursor: text !important;
}

/* showform展示用的 */
/* 表单项间距去小 */
>>> .showform .el-form-item {
  margin-bottom: 6px;
}

/* 标签去除间距 */
>>> .showform .el-form-item label {
  margin-bottom: 0;
}
</style>
<style>
.showform .el-form-item__error {
  padding-top: unset !important;
}
</style>