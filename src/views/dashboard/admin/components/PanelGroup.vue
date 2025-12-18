<template>
  <el-row :gutter="40"
          class="panel-group">
    <el-col :xs="12"
            :sm="12"
            :lg="6"
            class="card-panel-col">
      <div class="card-panel">
        <div class="card-panel-icon-wrapper icon-people">
          <!-- <svg-icon icon-class="peoples"
                    class-name="card-panel-icon" /> -->
          <i class="el-icon-s-data card-panel-icon"></i>
        </div>
        <div class="card-panel-description">
          <div class="card-panel-text">当日发送量</div>
          <count-to :start-val="0"
                    :end-val="subsCnt"
                    class="card-panel-num" />
        </div>
      </div>
    </el-col>
    <el-col :xs="12"
            :sm="12"
            :lg="6"
            class="card-panel-col">
      <div class="card-panel">
        <div class="card-panel-icon-wrapper icon-message">
          <svg-icon icon-class="documentation"
                    class-name="card-panel-icon" />
        </div>
        <div class="card-panel-description">
          <div class="card-panel-text">当日状态报告数</div>
          <count-to :start-val="0"
                    :end-val="sndCnt"
                    class="card-panel-num" />
        </div>
      </div>
    </el-col>
    <el-col :xs="12"
            :sm="12"
            :lg="6"
            class="card-panel-col">
      <div class="card-panel">
        <div class="card-panel-icon-wrapper icon-money">
          <!-- <svg-icon icon-class="peoples"
                    class-name="card-panel-icon" /> -->
          <i class="el-icon-s-data card-panel-icon"></i>
        </div>
        <div class="card-panel-description">
          <div class="card-panel-text">截止昨日本月发送量</div>
          <count-to :start-val="0"
                    :end-val="cnclCnt"
                    class="card-panel-num" />
        </div>
      </div>
    </el-col>
    <el-col :xs="12"
            :sm="12"
            :lg="6"
            class="card-panel-col">
      <div class="card-panel">
        <div class="card-panel-icon-wrapper icon-shopping">
          <svg-icon icon-class="documentation"
                    class-name="card-panel-icon" />
        </div>
        <div class="card-panel-description">
          <div class="card-panel-text">截止昨日本月状态报告成功总量</div>
          <count-to :start-val="0"
                    :end-val="sndSucc"
                    class="card-panel-num" />
        </div>
      </div>
    </el-col>
  </el-row>
</template>

<script>
import CountTo from "vue-count-to";
import {
  sumRTimeCustSmt,
  sumRTimeChnlRpt,
} from "@/api/monitoringPlatform";
import { getLst } from "@/api/statistics"
export default {
  components: {
    CountTo,
  },
  data () {
    return {
      subsCnt: 0,
      cnclCnt: 0,
      sndCnt: 0,
      sndSucc: 0,
      BgDate: new Date(new Date().toLocaleDateString()).getTime()
    };
  },
  mounted () {
    this.getdatalist();
    this.gettotallist();
    this.getTimeCustomerList();
  },
  methods: {
    // 当日发送总量 add by zhy 20230921
    async getdatalist () {
      sumRTimeCustSmt({
        CustNo: "all",
        timestamp: new Date().getTime(),
      }).then((res) => {
        if (res.data.length > 0) {
          this.subsCnt = parseInt(res.data[res.data.length - 1].smscnt)
        }
      });
    },
    // 截止昨日本月发送量 add by zhy 20230921
    async gettotallist () {
      var cond = new Object();
      cond.TrxCode = "qryStsChnl";
      cond.PageNo = 1;
      cond.PageSize = 50;
      const date = new Date(this.BgDate);
      // 2. 设置日期为本月第一天
      date.setDate(1);
      // 3. 格式化日期为 "YYYYmmdd" 格式
      cond.BgDate = date.getFullYear() +
        '' + (date.getMonth() + 1).toString().padStart(2, '0') +
        '' + date.getDate().toString().padStart(2, '0');
      // cond.BgDate = new Date(this.BgDate).format("Ymd");
      cond.EdDate = new Date(this.BgDate).format("Ymd");
      cond.SumTp = 'M'
      await getLst(cond).then(res => {
        if (res.Ds1.length > 1) {
          this.cnclCnt = parseInt(res.Ds1[res.Ds1.length - 1].sbmtcnt)
          this.sndSucc = parseInt(res.Ds1[res.Ds1.length - 1].feesucccnt)
        }
      })
    },
    //获取当日状态报告数 add by zhy 20230921
    async getTimeCustomerList () {
      sumRTimeChnlRpt({
        ChnlNo: "all",
        timestamp: new Date().getTime(),
      }).then((res) => {
        this.sndCnt = res.data.length
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.panel-group {
  margin-top: 18px;

  .card-panel-col {
    margin-bottom: 32px;
  }

  .card-panel {
    height: 108px;
    cursor: pointer;
    font-size: 12px;
    position: relative;
    overflow: hidden;
    color: #666;
    background: #fff;
    box-shadow: 4px 4px 40px rgba(0, 0, 0, 0.05);
    border-color: rgba(0, 0, 0, 0.05);

    &:hover {
      .card-panel-icon-wrapper {
        color: #fff;
      }

      .icon-people {
        background: #40c9c6;
      }

      .icon-message {
        background: #36a3f7;
      }

      .icon-money {
        background: #f4516c;
      }

      .icon-shopping {
        background: #34bfa3;
      }
    }

    .icon-people {
      color: #40c9c6;
    }

    .icon-message {
      color: #36a3f7;
    }

    .icon-money {
      color: #f4516c;
    }

    .icon-shopping {
      color: #34bfa3;
    }

    .card-panel-icon-wrapper {
      float: left;
      margin: 14px 0 0 14px;
      padding: 16px;
      transition: all 0.38s ease-out;
      border-radius: 6px;
    }

    .card-panel-icon {
      float: left;
      font-size: 48px;
    }

    .card-panel-description {
      font-weight: bold;
      margin: 26px;
      margin-left: 0px;

      .card-panel-text {
        line-height: 18px;
        color: rgba(0, 0, 0, 0.45);
        font-size: 16px;
        margin-bottom: 12px;
      }

      .card-panel-num {
        font-size: 20px;
      }
    }
  }
}

@media (max-width: 550px) {
  .card-panel-description {
    display: none;
  }

  .card-panel-icon-wrapper {
    float: none !important;
    width: 100%;
    height: 100%;
    margin: 0 !important;

    .svg-icon {
      display: block;
      margin: 14px auto !important;
      float: none !important;
    }
  }
}
</style>
