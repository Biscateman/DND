import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

type Task = {
  id: string;
  title: string;
  status: 'pending' | 'inprogress' | 'completed';
};

const initialTasks: Task[] = [
  { id: '1', title: 'Task One', status: 'pending' },
  { id: '2', title: 'Task Two', status: 'inprogress' },
  { id: '3', title: 'Task Three', status: 'completed' },
];

const DragDrop = () => {

  const [tasks, setTasks] = useState(initialTasks)
  const translationValueX = tasks.map(()=> useSharedValue(0))
  const translationValueY = tasks.map(()=> useSharedValue(0))

  const [dropZoneLayout, setDropZoneLayout] = useState({
    x:0,
    y:0,
    width:0,
    height:0
  })

  const [dragLayout, setDragLayout] = useState({
    x:0,
    y:0,
    width:0,
    height:0
  })

  const [taskLayout, settaskLayout] = useState<any>([])

  const handleChange = (index: number) => {
        console.log('Drop SuccessFul', index)
  }

  const createPanGestureHandler = (index: number) => {
    return Gesture.Pan()

    .onUpdate((event) =>{
      translationValueX[index].value = event.translationX
      translationValueY[index].value = event.translationY

    }).onEnd((event) => {

      const dropX = dragLayout.width+dropZoneLayout.x
      const dropY = dropZoneLayout.y

      if(taskLayout[index] && 
        taskLayout[index].x + event.translationX >= dropX &&
        taskLayout[index].x + event.translationX + taskLayout[index].width <= dropX + dropZoneLayout.width &&
        taskLayout[index].y + event.translationY >= dropY &&
        taskLayout[index].y + event.translationY + taskLayout[index].height <= dropY + dropZoneLayout.height 
      ){
        runOnJS(handleChange)(index)
      }else{
        translationValueY[index].value = withSpring(0)
        translationValueX[index].value = withSpring(0)
      }
    })
  }
  const panGestureHandler = tasks.map((item, index) => createPanGestureHandler(index))

  const animatedStyles = (index: number) => useAnimatedStyle(() => {
    return{
      transform: [
        {translateX: translationValueX[index].value},
        {translateY: translationValueY[index].value}

      ]
    }
  })

  return (
    <View style={styles.container}>
      <View style={styles.mainView}>
        <View style={styles.dragView}
          onLayout={(event)=> {
            const {width,x,y,height} = event.nativeEvent.layout
            setDragLayout({width,x,y,height})
          }}
        >
          {tasks.map((item, index) => {
            return (
             <GestureDetector key={index} gesture={panGestureHandler[index]}>
               <Animated.View
                onLayout={(event)=> {
                  const {width,x,y,height} = event.nativeEvent.layout
                  const updatedLayout: any = [...taskLayout]
                  updatedLayout[index]= {width,x,y,height}
                  settaskLayout(updatedLayout)
                  }}
                style={[styles.dragContent, animatedStyles(index)]}>
                <Text> {item.title}</Text>
              </Animated.View>
             </GestureDetector>
            )
          })}
        </View>
        <View style={styles.dropView}>
            <View style={styles.dropZone}
              onLayout={(event)=> {
            const {width,x,y,height} = event.nativeEvent.layout
            setDropZoneLayout({width,x,y,height})
          }}
            >

            </View>
        </View>
      </View>
    </View>
  )
}

export default DragDrop

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  mainView: {
    flex: 1, flexDirection: 'row'
  },
  dragView: {
    height: '100%',
    width: '40%',
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  dropView: {
    height: '100%',
    width: '60%',
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  dragContent: {
    width: 100,
    height: 100,
    borderWidth: 1,
    marginVertical: 10
  },
  dropZone: {
    width: '50%',
    height: '50%',
    borderWidth: 1,
  }
})