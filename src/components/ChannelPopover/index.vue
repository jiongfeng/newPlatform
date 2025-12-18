<template>
  <el-popover popper-class="showchnlaccount-popover"
              placement="right"
              min-width="260"
              trigger="click">
    <div class="popover-content">
      <table v-loading="loading">
        <tr>
          <td colspan="2"><span class="popover-label">通道名称：</span>{{chnlInfo.chnlname}}</td>
        </tr>
        <tr>
          <td><span class="popover-label">接口类型：</span>{{chnlInfo.inttp}}</td>
          <td><span class="popover-label">链路数：</span>{{chnlInfo.lnknum}}</td>
        </tr>
        <tr>
          <td><span class="popover-label">接入码
              <pre style="display: inline-block;margin: 0">&nbsp;</pre>：
            </span>{{chnlInfo.iserviceno}}
          </td>
          <td><span class="popover-label">流速
              <pre style="display: inline-block;margin: 0">&nbsp;</pre>：
            </span>{{chnlInfo.speed}}
          </td>
        </tr>
        <tr>
          <td colspan="2"><span class="popover-label">URL地址：</span>{{chnlInfo.IUrl}}</td>
        </tr>
        <tr>
          <td colspan="2"><a @click="toChnnl(chnlno)"
               style="float: right;color: #23527c;">查看详情</a></td>
        </tr>
      </table>
    </div>
    <a slot="reference"
       :title="chnlnoFormatter(chnlno)"
       @click="showChnlInfo(chnlno)"
       style="color:#409EFF;">{{serverchange(chnlno)}}</a>
  </el-popover>
</template>

<script>
import { getChnlInfo } from "@/api/SMSchannel/signextmap";
import { getChnlNoLst } from "@/api/commonApi";

export default {
  props: ['chnlno', 'channelListOptions'],
  data () {
    return {
      channelListOption: [],
      chnlInfo: {},
      loading: false
    }
  },
  async mounted () {
    this.channelListOption = this.channelListOptions
    // await this.GetChnlNoLst()
  },
  computed: {
    serverchange () {
      const map = new Map();
      this.channelListOption.forEach(item => {
        map.set(item.value, item.servno);
      });
      return (data) => {
        const servno = map.get(data);
        if (servno) {
          return `${data}-${servno}`;
        } else {
          return data;
        }
      }
    },
    // 短信通道格式化
    chnlnoFormatter (data) {
      const map = new Map();
      this.channelListOption.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
  },
  methods: {
    // 前往短信通道
    toChnnl (chnl) {
      this.$router.push({ name: "通道管理", params: { chnlno: chnl } })
    },
    // 获取发送通道
    async GetChnlNoLst () {
      this.channelListOptions = []
      const res = await getChnlNoLst()
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        this.channelListOptions.push({
          value: data[i].chnlno,
          label: data[i].chnlno + '-' + data[i].chnlname,
          servno: res.data[i].servno
        })
      }
    },
    // 显示通道信息
    async showChnlInfo (chnlno) {
      this.loading = true
      const formData = new FormData
      formData.append('chnlno', chnlno)
      const res = await getChnlInfo(formData)
      if (res.rspcode === '00000') {
        let logconf = JSON.parse(res.logconf)
        this.chnlInfo.chnlname = res.chnlname;
        this.chnlInfo.iserviceno = res.iserviceno;
        this.chnlInfo.lnknum = res.lnknum;
        this.chnlInfo.IUrl = logconf.IUrl;
        this.chnlInfo.inttp = res.inttp;
        this.chnlInfo.speed = res.speed;
      }
      this.loading = false
    },
  }
}
</script>

<style>
.showchnlaccount-popover {
  background-color: white;
  color: #333333;
  font-size: 12px;
}

.popover-label {
  color: gray;
}
</style>
