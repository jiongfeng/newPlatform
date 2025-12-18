<template>
  <el-dialog title="详细"
             :visible="visible"
             @close="close"
             width="60%"
             :close-on-click-modal="false"
             style="margin-top: -10vh">
    <el-form label-position="right"
             label-width="100px">
      <div>
        <div style="margin-top:10px;margin-bottom: 10px;color:#606266">
          基本信息:
        </div>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="账号">
              <el-input disabled
                        v-model="dialogId.acctNo"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="账号名">
              <el-input disabled
                        v-model="dialogId.acctName"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户号">
              <el-input disabled
                        v-model="dialogId.custId"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="证件号码">
              <el-input disabled
                        v-model="dialogId.icNumber"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号码">
              <el-input disabled
                        v-model="dialogId.telno"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机名称">
              <el-input disabled
                        v-model="dialogId.telName"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="签约机构">
              <el-input disabled
                        v-model="dialogId.signBranch"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="签约渠道">
              <el-input disabled
                        v-model="dialogId.signChannel"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="签约状态">
              <el-radio-group v-model="dialogId.signSts">
                <el-radio disabled
                          label="1">已签约</el-radio>
                <el-radio disabled
                          label="2">未签约</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="签约时间">
              <el-input disabled
                        v-model="dialogId.signDate"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="账户欠费状态">
              <el-radio-group v-model="dialogId.debtStatus">
                <el-radio disabled
                          label="0">正常</el-radio>
                <el-radio disabled
                          label="1">欠费</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收费">
              <el-radio-group v-model="dialogId.chrgFlag">
                <el-radio disabled
                          label="Y">是</el-radio>
                <el-radio disabled
                          label="N">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="VIP">
              <el-radio-group v-model="dialogId.vipFlg">
                <el-radio disabled
                          label="Y">是</el-radio>
                <el-radio disabled
                          label="N">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="signedoperator"
             style="height: 200px;overflow-y:auto;overflow-x: hidden;padding-right: 10px;"
             v-if="dialogId.items">
          <div style="margin-top:10px;margin-bottom: 10px;color:#606266">
            卡折关联信息:
          </div>
          <div v-for="(historyItem,index) in dialogId.items"
               :key="index">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="账号">
                  <el-input disabled
                            v-model="historyItem.acctNo"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="关联时间">
                  <el-input disabled
                            v-model="historyItem.relationDate"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="关联短信账号">
                  <el-input disabled
                            v-model="historyItem.changeAcctNo"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="关联状态">
                  <el-radio-group v-model="historyItem.relationType">
                    <el-radio disabled
                              label="0">换卡关联</el-radio>
                    <el-radio disabled
                              label="1">卡折关联</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </div>
      </div>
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
  name: "signedoperator-dialog",
  props: ["visible", "dialogId"],
  data () {
    return {
      formModel: {}, // 详情页数据  add by fqf 20201228
      pageno: '',
      pagesize: '',
      mode: '1', // 按钮颜色坐标 add by gdc 20191217
      daterange: [],
    };
  },
  mounted () { },
  methods: {
    //关闭按钮
    close () {
      this.$emit("update:visible", false);
    },
  },
};
</script>

<style scoped>
/deep/ .el-dialog__body {
  padding: 10px 20px;
}

/deep/.el-form-item {
  margin-bottom: 5px;
}
</style>
<style>
.btnsas {
  height: 25px;
  margin-top: 10px;
  width: 25px;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>