<template>
  <div class="children">
    <div>
      <div class="input"
           style="margin: 0px"
           v-show="label === '客户提交' || label === '状态推送'">
        <el-select v-model="value"
                   placeholder="请选择"
                   style="width: 100%"
                   @change="echartTopCondition"
                   size="mini">
          <el-option v-for="item in options"
                     :key="item.custno"
                     :label="item.custno + '-' + item.custname"
                     :value="item.custno">
          </el-option>
        </el-select>
      </div>

      <div class="input"
           v-show="label === '通道发送' || label === '状态返回'">
        <el-select v-model="value"
                   placeholder="请选择"
                   style="width: 100%"
                   @change="echartTopCondition"
                   size="mini">
          <el-option v-for="item in options"
                     :key="item.chnlno"
                     :label="item.chnlno + '-' + item.chnlname"
                     :value="item.chnlno">
          </el-option>
        </el-select>
      </div>

      <div class="input">
        <el-select v-model="NumType2"
                   placeholder="请选择"
                   style="width: 100px"
                   v-if="label === '状态返回'"
                   size="mini">
          <el-option v-for="item in NumTypeoptions2"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value">
          </el-option>
        </el-select>
        <el-select v-model="NumType"
                   placeholder="请选择"
                   style="width: 100px"
                   @change="echartTopCondition"
                   v-else
                   size="mini">
          <el-option v-for="item in NumTypeoptions"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value">
          </el-option>
        </el-select>
      </div>

      <div class="input">
        步长：
        <el-select v-model="interlengh"
                   placeholder="请选择"
                   style="width: 80px"
                   @change="echartTopCondition('changeInterLengh')"
                   size="mini">
          <el-option v-for="item in interlenghoptions"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value">
          </el-option>
        </el-select>
      </div>

      <div class="input">
        粒度：
        <el-select v-model="timelengh"
                   placeholder="请选择"
                   style="width: 80px"
                   @change="echartTopCondition('changeTimeLengh')"
                   size="mini">
          <el-option v-for="item in timelenghoptions"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value">
          </el-option>
        </el-select>
      </div>

      <div id="StartTime"
           class="input">
        开始时间：
        <el-time-picker style="width: 135px"
                        v-model="startTime"
                        placeholder="任意时间点"
                        @change="echartTopCondition('changeStartTime')"
                        size="mini">
        </el-time-picker>
      </div>

      <div id="timeData"
           class="input">
        日期：
        <el-date-picker style="width: 150px"
                        v-model="timeData"
                        type="date"
                        placeholder="选择日期"
                        :picker-options="pickerOptions"
                        @change="echartTopCondition('changeData')"
                        size="mini">
        </el-date-picker>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "chartDisplay",
  props: ['label', 'options'],
  mounted () {
    this.timeData = new Date()
    let numTpye = ''
    if (this.label === '状态返回') {
      numTpye = '2'
    } else {
      numTpye = this.NumType
    }
    this.$emit('conditionChange', {
      'value': this.value,
      'timeData': this.timeData,
      'startTime': this.startTime,
      'timelengh': this.timelengh,
      'interlengh': this.interlengh,
      'NumType': numTpye
    })
  },
  watch: {
    label: {
      deep: true,
      handler () {
        this.timeData = new Date()
      }
    }
  },
  data () {
    return {
      value: "*",
      NumType: "1",
      NumTypeoptions: [
        {
          value: "1",
          label: "短信数",
        },
        {
          value: "2",
          label: "计费数",
        },
      ],
      NumType2: '2',
      NumTypeoptions2: [
        {
          value: '2',
          label: "计费数"
        }
      ],
      interlengh: "60",
      interlenghoptions: [
        {
          value: "60",
          label: "60",
        },
        {
          value: "120",
          label: "120",
        },
        {
          value: "300",
          label: "300",
        },
        {
          value: "600",
          label: "600",
        },
      ],
      timelengh: "1",
      timelenghoptions: [
        {
          value: "0",
          label: "秒",
        },
        {
          value: "1",
          label: "分钟",
        },
      ],
      startTime: "",
      timeData: "",
      pickerOptions: {
        disabledDate (time) {
          let _now = Date.now()
          return time.getTime() > _now
          //日期大于当前的禁止
        }
      }
    };
  },
  methods: {
    echartTopCondition (item) {
      let numTpye = ''
      if (this.label === '状态返回') {
        numTpye = '2'
      } else {
        numTpye = this.NumType
      }
      if (item === 'changeData') {
        this.value = '*'
      }
      this.$emit('conditionChange',
        {
          'value': this.value,
          'timeData': this.timeData,
          'startTime': this.startTime,
          'timelengh': this.timelengh,
          'interlengh': this.interlengh,
          'NumType': numTpye
        })
      if (item === 'changeInterLengh' || item === 'changeTimeLengh') {
        if (this.chkStartTime()) {
        } else {
          this.$message.error('当前开始时间过大')
          this.startTime = ''
        }
      }

      if (item === 'changeStartTime') {
        if (this.chkStartTime()) {
        } else {
          this.$message.error('当前开始时间过大')
          this.startTime = ''
        }
      }

    },
    chkStartTime () {
      let inputTime = new Date(this.startTime).format('H:i')
      if (inputTime === '') {
        return 1;
      }
      let historyTime
      if (this.timeData === null) {
        historyTime = ''
      } else {
        historyTime = new Date(this.timeData).format('Y-m-d')
      }
      let tsize = this.timelengh
      let tspan = this.interlengh
      let now = new Date();
      let maxStartTime;
      let timeArr = inputTime.split(":");
      let startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), timeArr[0], timeArr[1]);

      if (tsize === '0') {
        maxStartTime = now.getTime() - tspan * 1000;
      } else {
        maxStartTime = now.getTime() - tspan * 1000 * 60;
      }

      // edit by lyb 2022.1.26
      /*修复当日期为空、时间输入超过当前的时间 的时候，跳过前端中“开始时间是否大于当前时间”的表单验证*/
      if (maxStartTime < startTime.getTime() && (historyTime == new Date().format('Y-m-d') || historyTime == '')) {
        return 0;
      } else {
        return 1;
      }
    }
  }
}
</script>

<style scoped>
.input {
  display: inline-block;
  margin-left: 10px;
}
</style>
