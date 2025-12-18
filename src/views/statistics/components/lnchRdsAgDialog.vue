<template>
  <el-dialog
    :visible="visible"
    width="40%"
    @close="close"
  >
    <el-row slot="title">
      <span>全部重推</span>
      <span style="font-size: 12px;color:#409EFF;"> ({{lnchRdsAgModel.custnoLabel}})</span>
    </el-row>
    <el-row slot="default">
      <el-form
        :model="lnchRdsAgModel"
        ref="lnchRdsAgModel"
        label-width="100px"
      >
        <el-row>
          <el-col :span="12">
            <el-form-item label="流水日期" prop="msgdate">
              <el-input :value="formatCharToDateTime(lnchRdsAgModel.msgdate)" disabled style="width: 80%;"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="请求时间">
              <el-time-picker
                is-range
                v-model="lnchRdsAgModel.daterange"
                placeholder="选择时间范围"
                format="HH:mm"
                @change="lnchRdsAgDaterangeChange"
                :clearable="false"
                :editable="false"
                style="width: 80%;"
              ></el-time-picker>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-row>
    <el-row slot="footer">
      <el-button type="primary" @click="lnchRdsAg" :loading="lnchRdsAgModel.loading">提交</el-button>
    </el-row>
  </el-dialog>
</template>

<script>
  import {sendLnchRdsAg} from "@/api/statistics";
  import {paramsToFormData} from "@/utils/tools";

  export default {
    name: "lnch-rds-ag-dialog",
    props: ['visible', 'options'],
    computed: {
      formatCharToDateTime() {
        return (data) => {
          if (data) {
            return data.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
          }
          return data;
        }
      }
    },
    watch: {
      visible(value, oldValue) {
        if (value) {
          if (this.options.msgdate === undefined) {
            this.options.msgdate = new Date().format("Ymd");
          }
          for (let index in this.options.customerListOptions) {
            if (this.options.customerListOptions[index].value === this.options.custno) {
              this.lnchRdsAgModel.custnoLabel = this.options.customerListOptions[index].label;
              break;
            }
          }
          this.lnchRdsAgModel.custno = this.options.custno;
          this.lnchRdsAgModel.msgdate = this.options.msgdate;
          this.lnchRdsAgModel.isall = this.options.isall;
          let beginTime = new Date(new Date(this.formatCharToDateTime(this.options.msgdate)).toLocaleDateString());
          let endTime = new Date(this.formatCharToDateTime(this.options.msgdate));
          endTime.setHours(23);
          endTime.setMinutes(59);
          this.lnchRdsAgModel.daterange = [];
          this.lnchRdsAgModel.daterange.push(beginTime);
          this.lnchRdsAgModel.daterange.push(endTime);
        }
      }
    },
    data() {
      return {
        lnchRdsAgModel: {
          custnoLabel: '',
          daterange: [],
          custno: '',
          msgdate: '',
          isall: '',
          loading: false,
        },
      }
    },
    methods: {
      /* 关闭弹窗事件 */
      close() {
        this.$emit("update:visible", false);
      },
      /*重发时间改变事件 add by sys 20200423*/
      lnchRdsAgDaterangeChange: function () {
        if (this.lnchRdsAgModel.daterange == '') { //清空
          // 设置时间
          let beginTime = new Date(new Date(this.formatCharToDateTime(this.lnchRdsAgModel.msgdate)).toLocaleDateString());
          let endTime = new Date(this.formatCharToDateTime(this.lnchRdsAgModel.msgdate));
          endTime.setHours(23);
          endTime.setMinutes(59);
          this.lnchRdsAgModel.daterange = [];
          this.lnchRdsAgModel.daterange.push(beginTime);
          this.lnchRdsAgModel.daterange.push(endTime);
        }
      },
      /*发送重推请求 edit by sys 20200423*/
      async lnchRdsAg() {
        /*后台响应前提交按钮不可使用 add by sys 20200513*/
        this.lnchRdsAgModel.loading = true;
        let params = {
          'custno': this.lnchRdsAgModel.custno,
          'msgdate': this.lnchRdsAgModel.msgdate,
          'bgrcvtime': new Date(this.lnchRdsAgModel.daterange[0]).format('Ymd:Hi'),
          'edrcvtime': new Date(this.lnchRdsAgModel.daterange[1]).format('Ymd:Hi'),
          'isall': this.lnchRdsAgModel.isall
        }
        /* 全天的情况 不发送开始结束时间 add by sys 20200430 */
        if (new Date(this.lnchRdsAgModel.daterange[0]).format('Hi') == '0000'
          && new Date(this.lnchRdsAgModel.daterange[1]).format('Hi') == '2359') {
          delete params.bgrcvtime;
          delete params.edrcvtime;
        }
        const res = await sendLnchRdsAg(paramsToFormData(params))
        if (res.rspcode == '00000') {
          if (res.HostCode == '000000') {
            this.$message.success('指令发送成功,请等待程序异步推送');
            this.$emit("update:visible", false);
          } else {
            this.$message.error(res.HostMsg);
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
