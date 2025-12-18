<template>
  <div id="box-top">
    <h3>
      {{title}}
      <small>{{smallTitle}}</small>
    </h3>
  </div>
</template>

<script>
    export default {
        name: "boxTop",
        props: ['title','smallTitle']
    }
</script>

<style scoped>
  #box-top{
    background-color: #eaeaea;
    padding-left: 20px;
    padding-top: 1px;
    padding-bottom: 1px;
  }
  #box-top h3{
    font-size: 28px;
    font-weight: 300;
    color: #666;
    letter-spacing: -1px;
    line-height: 5px;
  }
  #box-top small{
    font-weight: 300;
    font-size: 14px;
  }
</style>
