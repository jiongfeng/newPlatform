<template>
  <div class="app-container">
    <boxTop title="内存队列"
            smallTitle="总览"></boxTop>
    <div id="box-content"
         style="height: 100%;">
      <el-tabs type="border-card">
        <el-tab-pane class="eltabpane">
          <span slot="label"><i class="el-icon-date"></i> 短信队列</span>
          <el-row :gutter="20">
            <el-col :span="12">
              <listBox :data="shortmessage"
                       title2="MT短信"
                       style="height: 300px;"
                       bgccolor="#f3c200"
                       @del="del"></listBox>
            </el-col>
            <el-col :span="12">
              <listBox :data="statusReport"
                       title2="状态报告"
                       style="height: 300px;"
                       bgccolor="#1bbc9b"
                       @del="del"></listBox>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <listBox :data="snd_list"
                       title2="MT发送队列"
                       bgccolor="#67809f"
                       style="height: 250px;"
                       @del="del"></listBox>
            </el-col>
            <el-col :span="12">
              <listBox :data="trans_list"
                       title2="滞留切换次数"
                       style="height: 250px;"
                       bgccolor="#95a5a6"
                       @del="del"></listBox>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <listBox :data="upstream"
                       title2="MO上行"
                       bgccolor="#e26a6a"
                       style="min-height: 200px;"
                       @del="del"></listBox>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import listBox from "./components/listBox";
import boxTop from "./components/boxTop";
import { getSmsQueue } from "@/api/monitoringPlatform";

export default {
  name: "ramQueue",
  components: {
    listBox,
    boxTop,
  },
  data () {
    return {
      snd_list: [],
      shortmessage: [],
      statusReport: [],
      upstream: [],
      trans_list: [],
      shortmessagemap: {
        mtlen: "短信内容表 :",
        mtsmtlen: "发送成功条数 :",
        mtresp: "发送成功集合 :",
        mtseqlen: "返回序号:",
        mtsmtfaillen: "发送失败条数 :",
        mtrespfail: "发送失败集合 :",
      },
      statusReportmap: {
        rptlen: "状态内容表:",
        rptlstlen: "推送中混合队列:",
        rptfaillen: "推送失败集合:",
        rptdspcnt: "推送失败计数:",
        rptsavelen: "待入库队列:",
        rptendlen: "待完成队列:",
      },
      upstreammap: {
        molen: "上行内容表:",
        molstlen: "推送中队列:",
        modsperrlen: "推送失败集合:",
        modspcnt: "推送失败计数:",
        mosavelen: "待入库队列:",
        mounklen: "未匹配队列:",
        moendlen: "待完成队列:",
      },
    };
  },
  mounted () {
    this.getData();
  },
  methods: {
    del () {
      this.shortmessage = [];
      this.statusReport = [];
      this.upstream = [];
      this.snd_list = [];
      this.trans_list = [];
      this.getData();
    },
    getData () {
      getSmsQueue({
        timestamp: new Date().getTime(),
      }).then((res) => {
        this.snd_list = res.sndlist;
        this.trans_list = res.translist;
        for (const i in this.shortmessagemap) {
          let key = i;
          let value = this.shortmessagemap[i];
          if (res.sms[key] !== undefined) {
            this.shortmessage.push({
              key: key,
              value: res.sms[key],
              name: value,
            });
          }
        }
        for (const i in this.statusReportmap) {
          let key = i;
          let value = this.statusReportmap[i];
          if (res.sms[key] !== undefined) {
            this.statusReport.push({
              key: key,
              value: res.sms[key],
              name: value,
            });
          }
        }
        for (const i in this.upstreammap) {
          let key = i;
          let value = this.upstreammap[i];
          if (res.sms[key] !== undefined) {
            this.upstream.push({ key: key, value: res.sms[key], name: value });
          }
        }
        for (let i in res.custrptlist) {
          let sum = 0;
          sum = sum + res.custrptlist[i].custrptlen;
          this.statusReport.splice(2, 0, {
            key: res.custrptlist[i].custrpt,
            length: res.custrptlist[i].custrptlen,
            value: sum,
            name: "机构队列",
          });
        }
      });
    },
  },
};
</script>

<style scoped>
.app-container {
  background-color: #eaeaea;
}
#box-content {
  background-color: #fff;
}
.page {
  width: 45%;
  /* max-height: 300px; */
  float: left;
}
</style>
<style>
.rowstyle {
  display: flex;
  flex-direction: column;
}
</style>