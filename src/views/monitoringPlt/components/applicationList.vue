<template>
  <div class="app-container">
    <el-collapse accordion v-model="activeNames">
      <el-collapse-item name="1">
        <template slot="title">
          <h3 :style={backgroundColor:bgccolor} v-if="bgccolor === '#f3c200'" style="color: #333333">
            <i class="el-icon-setting"></i>
            {{title}}
            <span style="font-size: 12px;margin-left: 5px">{{samlltitle}}</span>
          </h3>
          <h3 :style={backgroundColor:bgccolor} v-else style="color: white">
            <i class="el-icon-setting"></i>
            {{title}}
            <span style="font-size: 12px;margin-left: 5px">{{samlltitle}}</span>
          </h3>
        </template>
        <div id="content" v-for="item in list" :key="item.name">
          <div style="width:80px;display: inline-block;margin-left: 2%">{{item.name}}</div>
          <div style="width:40px;display: inline-block;font-weight: bold">{{item.PID}}</div>
          <div style="width:100px;display: inline-block"><a style="color: #5b9bd1" @click="singlereload(item.name)">reload</a> respawn</div>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script>
  import {_reload} from "@/api/monitoringPlatform";

  export default {
    name: "applicationList",
    props: ['title', 'samlltitle', 'list', 'bgccolor'],
    data() {
      return {
        activeNames: ['1'], //默认展开
        msg: ''
      };
    },
    methods: {
      async singlereload(item) {
        let timestamp = new Date().getTime()
        const formData = new FormData()
        formData.append('nodenm', item)
        formData.append('timestamp', timestamp)
        const res = await _reload(formData)
        if (res.rspcode === '00000') {
          this.$message({
            type: 'success',
            message: '重载数据成功!'
          });
          this.msg = 'success'
        } else {
          this.$message({
            type: 'error',
            message: `重载${item}节点失败！原因：${res.rspmsg}`
          });
        }
        this.$emit('onClickRelod', this.msg)
      }
    }
  }
</script>

<style scoped>
  .app-container {
    width: 45%;
    display: inline-block;
    padding-left: 0;
  }
  i{
    margin-right: 10px;
    padding-left: 10px;
  }
  h3{
    width: 100%;
    font-size: 18px;
    font-weight: 300;
    color: blue;
    background-color: #d37272;
  }
  #content {
    width: 100%;
    margin-top: 10px;
    font-size: 14px;
  }
  #content div {
    margin-left: 25%;
  }
  /deep/ .el-collapse-item__arrow.is-active {
    display: none;
  }
  /deep/ .el-collapse-item__arrow, .el-tabs__nav {
    display: none;
  }
  /deep/ .el-collapse-item__header {
    line-height: 40px;
  }
  /deep/ .el-collapse {
    border-top: none;
    border-bottom: none;
  }
</style>
