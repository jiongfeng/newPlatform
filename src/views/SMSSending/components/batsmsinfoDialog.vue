<template>
  <div>
    <el-dialog title="详细"
               :visible="visible"
               @close="close"
               top="5vh"
               :close-on-click-modal="false"
               width="60%">
      <el-form label-width="100px"
               :model="formModel"
               ref="formModel">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="ID">
              <el-input disabled
                        v-model="formModel.id"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="12">
            <el-form-item label="客户号">
              <el-input disabled
                        v-model="formModel.custno"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <el-form-item label="发送机构">
              <el-input disabled
                        v-model="formModel.branch"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产品编号">
              <el-input disabled
                        v-model="formModel.prdtid"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="号码数量">
              <el-input disabled
                        v-model="formModel.phcnt"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="目的号码">
              <el-input type="textarea"
                        rows="5"
                        v-model="formModel.phone"
                        style="width: 96%"
                        disabled>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="短信内容">
              <el-input type="textarea"
                        v-model="formModel.content"
                        style="width: 96%"
                        disabled>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发送状态">
              <!--<el-input v-model="detailModel.status" disabled></el-input>-->
              <el-select v-model="formModel.state"
                         clearable
                         placeholder="请选择"
                         disabled
                         style="width: 90%">
                <el-option v-for="item in statusOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="返回码">
              <el-input v-model="formModel.retcode"
                        style="width: 90%"
                        disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="记录时间">
              <el-input v-model="formModel.regtime"
                        style="width: 90%"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发送时间">
              <el-input v-model="formModel.sndtime"
                        style="width: 90%"
                        disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="批次号">
              <el-input disabled
                        v-model="formModel.batno"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最后更新时间">
              <el-input v-model="formModel.lasttime"
                        style="width: 90%"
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
  </div>
</template>

<script>
import { getBatSmsInfo } from "@/api/smssending.js";
import { getentplist } from "@/api/SMSaccoung/user";

export default {
  name: "batsmsinfo-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    id: {
      type: String,
      default () {
        return "0";
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        await this.Getentplist()
        await this.getBatSmsInfo(this.id);
      }
    },
  },
  computed: {},
  data () {
    return {
      formModel: {
        id: '',
        batno: '',
        content: '',
        // custno: '',
        branch: '',
        phone: '',
        prdtid: '',
        state: '',
        lasttime: '',
        phcnt: '',
        regtime: '',
        sndtime: '',
        retcode: '',
      },
      agentOptions: [],
      statusOptions: [
        { value: '0', label: '未提交' },
        { value: '1', label: '提交成功' },
        { value: '2', label: '提交失败' }
      ],
    }
  },
  mounted () { },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    /* 获取详情 */
    async getBatSmsInfo () {
      let res = await getBatSmsInfo({ id: this.id });
      if (res.rspcode == "00000") {
        /* 给Vue的Data赋值 */
        for (let p in this.formModel) {
          if (res[p]) {
            this.formModel[p] = res[p];
          }
        }
        for (var i = 0; i < this.agentOptions.length; i++) {
          if (this.agentOptions[i].value == res.branch) {
            this.formModel.branch = this.agentOptions[i].label
          }
        }
      }
    },
    // 获取归属客户
    async Getentplist () {
      this.agentOptions = [];
      const res = await getentplist();
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        this.agentOptions.push({
          value: data[i].entpid,
          label: data[i].entpid + "-" + data[i].entpname,
        });
      }
    },
  },
}
</script>

<style scoped>
</style>