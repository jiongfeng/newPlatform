<template>
  <el-dialog title="三要素验证流水详情"
             :visible="visible"
             top="15vh"
             :close-on-click-modal="false"
             @close="close">
    <el-form :model="detailForm"
             ref="detailForm"
             v-loading="loading"
             label-width="100px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="机构号"
                        style="margin-bottom: 10px;">
            <el-input v-model="detailForm.orgno"
                      style="width: 80%;"
                      size="small"
                      disabled>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="渠道号"
                        style="margin-bottom: 10px;"
                        prop="chnlno">
            <el-input v-model="detailForm.chnlno"
                      style="width: 80%;"
                      size="small"
                      disabled>
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="流水号"
                        style="margin-bottom: 10px;"
                        prop="reqno">
            <el-input v-model="detailForm.reqno"
                      style="width: 80%;"
                      size="small"
                      disabled>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="来源类型"
                        style="margin-bottom: 10px;"
                        prop="fromtp">
            <el-select v-model="detailForm.fromtp"
                       filterable
                       placeholder="请选择"
                       style="width: 80%;"
                       size="small"
                       disabled>
              <el-option v-for="item in searchModel.fromTpOptions"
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
          <el-form-item label="手机号"
                        style="margin-bottom: 10px;">
            <el-input v-model="detailForm.phone"
                      style="width: 80%;"
                      size="small"
                      disabled>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="身份证号"
                        style="margin-bottom: 10px;"
                        prop="idno">
            <el-input v-model="detailForm.idno"
                      style="width: 80%;"
                      size="small"
                      disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="姓名"
                        style="margin-bottom: 10px;"
                        prop="idnm">
            <el-input v-model="detailForm.idnm"
                      style="width: 80%;"
                      size="small"
                      disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="查询方式"
                        style="margin-bottom: 10px;"
                        prop="qrytp">
            <el-select v-model="detailForm.qrytp"
                       filterable
                       placeholder="请选择"
                       size="small"
                       style="width:80%;"
                       disabled>
              <el-option v-for="item in searchModel.qryTpOptions"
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
          <el-form-item label="请求时间"
                        style="margin-bottom: 10px;"
                        prop="sbmttime">
            <el-input v-model="detailForm.sbmttime"
                      style="width: 80%;"
                      size="small"
                      disabled>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="响应时间"
                        style="margin-bottom: 10px;"
                        prop="donetime">
            <el-input v-model="detailForm.donetime"
                      style="width: 80%;"
                      size="small"
                      disabled>
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="查询状态"
                        style="margin-bottom: 10px;"
                        prop="rspcode">
            <el-select v-model="detailForm.rspcode"
                       filterable
                       placeholder="请选择"
                       size="small"
                       style="width:80%;"
                       disabled>
              <el-option v-for="item in searchModel.rspcodeOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="返回结果"
                        style="margin-bottom: 10px;"
                        prop="chkret">
            <el-select v-model="detailForm.chkret"
                       filterable
                       placeholder="请选择"
                       size="small"
                       style="width:80%;"
                       disabled>
              <el-option v-for="item in searchModel.chkRetOptions"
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
          <el-form-item label="运营商"
                        style="margin-bottom: 10px;"
                        prop="teletp">
            <el-select v-model="detailForm.teletp"
                       placeholder="请选择"
                       style="width: 80%;"
                       size="small"
                       disabled>
              <el-option v-for="item in searchModel.teleTpOptions"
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
          <el-form-item label="备注"
                        prop="remark"
                        style="width: 93%;margin-bottom: 10px;">
            <el-input type="textarea"
                      size="small"
                      v-model="detailForm.remark"
                      disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="close">
        关闭
      </el-button>
    </template>

  </el-dialog>
</template>

<script>
export default {
  name: "trijournal-dialog",
  props: ["visible", "id", "detailForms"],
  watch: {
    async visible (value, oldValue) {
      if (value) {
        this.loading = true
        this.detailForm.fromtp = this.detailForms.fromtp
        this.detailForm.chnlno = this.detailForms.chnlno
        this.detailForm.reqno = this.detailForms.reqno
        this.detailForm.telno = this.detailForms.telno
        this.detailForm.idno = this.detailForms.idno
        this.detailForm.idnm = this.detailForms.idnm
        this.detailForm.qrytp = this.detailForms.qrytp
        this.detailForm.sbmttime = this.detailForms.sbmttime
        this.detailForm.donetime = this.detailForms.donetime
        this.detailForm.rspcode = this.detailForms.rspcode
        this.detailForm.chkret = this.detailForms.chkret
        this.detailForm.teletp = this.detailForms.teletp
        this.detailForm.remark = this.detailForms.remark
        this.detailForm.orgno = this.detailForms.orgno
        this.detailForm.phone = this.detailForms.phone
        this.loading = false
      }
    }
  },
  computed: {
  },
  data () {
    return {
      detailForm: {
        orgno: "",
        fromtp: "",
        chnlno: "",
        reqno: "",
        telno: "",
        idno: "",
        idnm: "",
        qrytp: "",
        sbmttime: "",
        donetime: "",
        rspcode: "",
        chkret: "",
        teletp: "",
        remark: "",
        phone: ""
      },
      searchModel: {
        qryTpOptions: [
          { value: "1", label: "计费" },
          { value: "2", label: "不计费" },
        ],
        fromTpOptions: [
          { value: "1", label: "页面" },
          { value: "2", label: "接口" },
        ],
        chkRetOptions: [
          { value: "00", label: "手机号、证件号、姓名均一致" },
          { value: "01", label: "手机号一致，证件号和姓名不一致" },
          { value: "02", label: "手机号和证件号一致，姓名不一致" },
          { value: "03", label: "手机号和姓名一致，证件号不一致" },
        ],
        rspcodeOptions: [
          { value: "00", label: "查询成功" },
          { value: "01", label: "XXX、XXX参数不能为空" },
          { value: "02", label: "xxx、xxxx格式传递出错应该是XXX应该是XXXXX格式" },
          { value: "03", label: "服务端错误" },
          { value: "04", label: "时间误差在正负20分钟以内，当前发送的连接已超时" },
          { value: "09", label: "机构验证出错" },
          { value: "10", label: "ip无权限访问本接口" },
          { value: "11", label: "机构密钥错误" },
          { value: "13", label: "余额不足" },
          { value: "14", label: "查无记录" },
          { value: "15", label: "序列号重复" },
          { value: "18", label: "运营商未授权" },
          { value: "-1", label: "运营商未授权" }
        ],
        teleTpOptions: [
          { value: "1", label: "中国电信" },
          { value: "2", label: "中国联通" },
          { value: "3", label: "中国移动" },
        ],
      },
      showModel: {
        linkfile: '',
      },
      orgListOptions: [],
      customerListOptions: [],
      prdtTypeOptions: [],
      loading: false
    }
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
  }
}
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
.green {
  color: #1ab394;
}
.pull-left {
  margin-left: 30px;
}
</style>
