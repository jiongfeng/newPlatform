<template>
  <el-dialog :title="formModel.type == 'add' ? '新增通道组' : formModel.type == 'update' ? '编辑通道组' : '浏览通道组'"
             :visible="visible"
             @close="close"
             :close-on-click-modal="false"
             custom-class="channergroup-dialog">
    <el-form :model="formModel"
             :rules="rules"
             ref="formModel"
             label-width="100px"
             v-loading="loading"
             class="channergroup-ruleForm">
      <el-form-item label="编号"
                    prop="chnlgrpno">
        <el-input v-model="formModel.chnlgrpno"
                  placeholder="由字母和数字组成"
                  :disabled="formModel.type != 'add'"></el-input>
      </el-form-item>

      <el-form-item label="名称"
                    prop="chnlgrpname">
        <el-input v-model="formModel.chnlgrpname"
                  placeholder="请输入通道组名称"
                  :disabled="formModel.type == 'readOnly'"></el-input>
      </el-form-item>

      <el-form-item label="通道分流"
                    prop="cflow">
        <label>当有多条可用通道时</label><br />
        <el-select v-model="formModel.cflow"
                   filterable
                   placeholder="请选择"
                   :disabled="formModel.type == 'readOnly'"
                   style="width:100%">
          <el-option v-for="item in showModel.cflowOptions"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value">
          </el-option>
        </el-select>
        <span style="color: #ed5666;">当前通道分值=通道等级，后期扩展成链路质量等综合分值</span>
      </el-form-item>

      <el-form-item label="状态"
                    prop="state">
        <el-radio-group v-model="formModel.state"
                        :disabled="formModel.type == 'readOnly'">
          <el-radio label="0">启用</el-radio>
          <el-radio label="1">停用</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="最后更新时间"
                    prop="lasttime"
                    v-if="formModel.type == 'update'">
        <el-input v-model="formModel.lasttime"
                  disabled></el-input>
      </el-form-item>

      <el-form-item label="备注"
                    prop="remark">
        <el-input v-model="formModel.remark"
                  :disabled="formModel.type == 'readOnly'"></el-input>
      </el-form-item>

    </el-form>
    <template #footer>
      <el-button @click="resetForm('formModel')"
                 v-if="formModel.type=='add'"
                 :disabled="loading">
        重置
      </el-button>
      <el-button type="primary"
                 @click="submitForm('formModel')"
                 v-if="formModel.type!='readOnly'"
                 :disabled="loading">
        保存
      </el-button>
      <el-button type="primary"
                 @click="formModel.type = 'update'"
                 v-if="formModel.type == 'readOnly'"
                 :disabled="loading">
        编辑
      </el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { getchnlGropInfo, savechnlgrp } from "@/api/SMSchannel/channelGroup";

export default {
  name: "channel-group-add-or-update-dialog",
  props: ['visible', 'id'],
  watch: {
    visible (value, oldValue) {
      let that = this
      that.$nextTick(() => {
        that.$refs['formModel'].resetFields();
      })
      if (value) {
        if (that.id == '0') {
          that.formModel.type = 'add';
        } else {
          that.formModel.type = 'readOnly';
          that.getInfoGroup(that.id)
        }
      }
    }
  },
  data () {
    return {
      formModel: {
        chnlgrpno: '',
        chnlgrpname: '',
        cflow: '0',
        state: '0',
        remark: "",
        type: '',
        lasttime: '', // 最后更新时间
      },
      showModel: {
        cflowOptions: [
          { value: "0", label: "只采用最高等级的通道,并按权重分流" },
          { value: "1", label: "按通道组成员自定义权重分流(忽略通道等级)" },
          { value: "2", label: "按通道的等级作为权重分流(忽略通道组成员权重)" },
          { value: "3", label: "按成员权重和等级的加权值进行分流" },
        ]
      },
      rules: {
        chnlgrpno: [
          { required: true, message: '请输入通道组编号', trigger: 'blur' },
          { min: 0, max: 16, message: '请输入1~16个字符', trigger: 'blur' },
          { pattern: /^(?![a-zA-Z]+$)(?!\d*$)[A-Za-z0-9]+$/, message: '必须由字母和数字组成', trigger: 'blur' }
        ],
        remark: [
          { min: 0, max: 60, message: '请输入1~60个字符', trigger: 'blur' },
        ],
        chnlgrpname: [
          { required: true, message: '请输入通道组名称', trigger: 'blur' },
          { min: 0, max: 64, message: '请输入1~64个字符', trigger: 'blur' },
        ],
        /* 验证通道、权重 */
        chnlno: [
          { required: true, message: '请选择通道', trigger: 'change' },
        ]
      },
      loading: false
    }
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    /* 重置表单 */
    resetForm (formName) {
      this.$refs[formName].resetFields();
    },
    /* 保存通道组表单提交 */
    submitForm (formName) {
      let that = this;
      that.loading = true
      this.$refs[formName].validate(function (valid) {
        if (valid) {
          that.saveInfoGroup();
        } else {
          that.$message.error('验证错误')
          return false;
        }
      });
      that.loading = false
    },
    /* 保存通道组 */
    async saveInfoGroup () {
      const formData = new FormData
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i])
      }
      const res = await savechnlgrp(formData)
      if (res.rspcode === '00000') {
        this.$message.success('保存成功')
        this.$emit("update:visible", false);
        this.$emit('get-data', '0')
      }
    },
    /* 获取单条消息(通道组) */
    async getInfoGroup (uid) {
      this.loading = true
      const formData = new FormData
      formData.append('chnlgrpno', uid)
      const res = await getchnlGropInfo(formData)
      if (res.rspcode === '00000') {
        /* 给Vue的Data赋值 */
        for (let p in this.formModel) {
          if (res[p]) {
            this.formModel[p] = res[p]
          }
        }
        this.loading = false
      } else {
        this.loading = false
      }
    },
  }
}
</script>

<style>
.el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
@media screen and (min-width: 1201px) {
  .channergroup-dialog {
    width: 30%;
  }
}
@media screen and (max-width: 1600px) {
  .channergroup-dialog {
    top: -10%;
    width: 40%;
  }
}
@media screen and (max-width: 1300px) {
  .channergroup-dialog {
    top: -10%;
    width: 55%;
  }
  .channergroup-ruleForm {
    height: 65vh;
    padding-right: 10px;
    overflow-y: auto;
  }
}
</style>
