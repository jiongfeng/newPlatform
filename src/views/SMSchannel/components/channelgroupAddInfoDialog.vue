<template>
  <el-dialog :title="detailModel.type == 'add' ? '新增通道成员' : detailModel.type == 'update' ? '编辑通道成员' : '浏览通道成员'"
             :visible="visible"
             @close="close"
             :close-on-click-modal="false"
             custom-class="channergroupInfo-dialog">
    <el-form :model="detailModel"
             :rules="rules"
             ref="detailModel"
             label-width="100px"
             v-loading="loading">
      <el-form-item label="选择通道"
                    prop="chnlno">
        <el-select v-model="detailModel.chnlno"
                   filterable
                   clearable
                   placeholder="请选择"
                   :disabled="detailModel.type != 'add'"
                   style="width: 100%">
          <el-option v-for="item in channelListOptions"
                     :key="item.value"
                     :label="item.value + '-' + item.servno"
                     :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="权重"
                    prop="wt">
        <el-input v-model="detailModel.wt"
                  :disabled="detailModel.type == 'readOnly'"></el-input>
      </el-form-item>

      <el-form-item label="状态"
                    prop="state">
        <el-radio-group v-model="detailModel.state"
                        :disabled="detailModel.type == 'readOnly'">
          <el-radio label="0">启用</el-radio>
          <el-radio label="1">停用</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="备注"
                    prop="remark">
        <el-input v-model="detailModel.remark"
                  :disabled="detailModel.type == 'readOnly'"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button v-if="detailModel.type=='add'"
                 @click="resetForm('detailModel')"
                 :disabled="loading">
        重置
      </el-button>
      <el-button type="primary"
                 v-if="detailModel.type!='readOnly'"
                 @click="submitChnlForm('detailModel')"
                 :disabled="loading">
        保存
      </el-button>
      <el-button type="primary"
                 v-if="detailModel.type == 'readOnly'"
                 @click="detailModel.type = 'update'"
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
import { getChnlNoLst } from "@/api/commonApi";
import { getmemberinfo, savemember } from "@/api/SMSchannel/channelGroup";

export default {
  name: "channel-group-add-info-dialog",
  props: ['visible', 'id', 'chnlgrpno'],
  watch: {
    async visible (value, oldValue) {
      let that = this
      await that.GetChnlNoLst()
      if (value) {
        that.$nextTick(() => {
          that.$refs.detailModel.resetFields()
        })
        if (that.id === '0') {
          that.detailModel.type = 'add';
          that.detailModel.chnlgrpno = that.chnlgrpno
        } else {
          this.detailModel.type = 'readOnly';
          await this.getInfo(that.chnlgrpno, that.id)
        }
      }
    }
  },
  data () {
    return {
      /* 通道成员参数定义 */
      detailModel: {
        chnlgrpno: '',
        chnlno: '',
        wt: '100',
        state: '0',
        remark: "",
        type: '',
      },
      channelListOptions: [],
      rules: {
        /* 验证通道、权重 */
        chnlno: [
          { required: true, message: '请选择通道', trigger: 'change' },
        ],
        remark: [
          { min: 0, max: 60, message: '请输入1~60个字符', trigger: 'blur' },
        ],
        wt: [
          { required: true, message: '请输入权重', trigger: 'blur' },
          { min: 0, max: 4, message: '请输入1~4位整数', trigger: 'blur' },
          { pattern: /^[0-9]*[1-9][0-9]*$/, message: '请输入整数' }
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
    /* 保存通道成员 */
    submitChnlForm (detailName) {
      let that = this;
      that.loading = true
      this.$refs[detailName].validate(function (valid) {
        if (valid) {
          that.saveInfoChnl();
        } else {
          that.$message.error("验证错误");
          return false;
        }
      });
      that.loading = false
    },
    /* 保存通道成员 */
    async saveInfoChnl () {
      const formData = new FormData
      for (const i in this.detailModel) {
        formData.append(i, this.detailModel[i])
      }
      const res = await savemember(formData)
      if (res.rspcode === '00000') {
        this.$message.success("操作成功！");
        this.$emit('update:visible', false)
        this.$emit('get-data', '1')
      }
    },
    /* 获取成员单条信息 */
    async getInfo (chnlgrpno, chnlno) {
      this.loading = true
      const formData = new FormData
      formData.append('chnlgrpno', chnlgrpno)
      formData.append('chnlno', chnlno)
      const res = await getmemberinfo(formData)
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        for (let p in this.detailModel) {
          if (res[p]) {
            this.detailModel[p] = res[p]
          }
        }
        this.loading = false
      } else {
        this.loading = false
      }
    },
    /* 获取通道列表 */
    async GetChnlNoLst () {
      this.channelListOptions = []
      const res = await getChnlNoLst()
      if (res.rspcode === '00000') {
        let data = res.data;
        for (let i = 0; i < data.length; i++) {
          if (data[i].state === "0") {
            this.channelListOptions.push({ value: data[i].chnlno, label: data[i].chnlno + '-' + data[i].chnlname, servno: data[i].servno })
          } else {
            this.channelListOptions.push({
              value: data[i].chnlno,
              label: data[i].chnlno + '-' + data[i].chnlname + '(已停用)',
              servno: data[i].servno
            })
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
