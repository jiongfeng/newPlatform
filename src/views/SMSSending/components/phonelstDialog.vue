<template>
  <div>
    <el-dialog title="运营商归属"
               :visible="visible"
               @close="close"
               top="5vh"
               width="60%">
      <el-row :gutter="20">
        <el-col :span="8"> 移动号码：<span class="phone-num">{{phonenum.yd}}</span>个</el-col>
        <el-col :span="8"> 联通号码：<span class="phone-num">{{phonenum.lt}}</span>个</el-col>
        <el-col :span="8"> 电信号码：<span class="phone-num">{{phonenum.dx}}</span>个</el-col>
        <!-- <el-col :span="6"> 物联网号码：<span class="phone-num">{{phonenum.ioT}}</span>个</el-col> -->
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-input type="textarea"
                    v-model="phonelist.yd"
                    :rows="10"
                    placeholder="移动号码"
                    readonly></el-input>
        </el-col>
        <el-col :span="8">
          <el-input type="textarea"
                    v-model="phonelist.lt"
                    :rows="10"
                    placeholder="联通号码"
                    readonly></el-input>
        </el-col>
        <el-col :span="8">
          <el-input type="textarea"
                    v-model="phonelist.dx"
                    :rows="10"
                    placeholder="电信号码"
                    readonly></el-input>
        </el-col>
        <!-- <el-col :span="6">
          <el-input type="textarea"
                    v-model="phonelist.ioT"
                    :rows="10"
                    placeholder="物联网号码"
                    readonly></el-input>
        </el-col> -->
      </el-row>
      <br />
      <el-row>
        <el-button size="mini"
                   style="float: right"
                   @click="close">关闭</el-button>
      </el-row>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "phonelst-dialog",
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    phonelist: {
      type: Object,
    },
    phonenum: {
      type: Object,
    }
  },
  watch: {},
  data () {
    return {};
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
  },
};
</script>

<style scoped>
.phone-num {
  color: #f56c6c;
}
</style>
