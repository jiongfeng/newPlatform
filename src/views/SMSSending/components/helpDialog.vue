<!-- 定制短信帮助弹窗 -->
<template>
  <div>
    <el-dialog title="帮助"
               :visible="visible"
               @close="close"
               top="5vh"
               width="40%">
      <div class="blue">
        <label><span>●</span>&nbsp;&nbsp;汉字、数字和英文都表示1个长度。</label>
      </div>
      <div class="blue">
        <label><span>●</span>&nbsp;&nbsp;发手机一条为70个字。长短信为每条67个字。</label>
      </div>
      <div class="blue">
        <label><span>●</span>&nbsp;&nbsp;点对点短信只支持11位的手机号码。</label>
      </div>
      <div>
        <a href="/sndsmshelp.png"
           target="_blank">
          <img src="/sndsmshelp.png"
               title="点击查看大图"
               style="width: 592px;height: 494px;" />
        </a>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "help-dialog",
  components: {},
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  data () {
    return {

    };
  },
  mouted () { },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
  }
};
</script>
<style scoped>
.blue {
  font-size: 14px;
  line-height: 14px;
  margin-top: 5px;
  margin-bottom: 5px;
}
</style>