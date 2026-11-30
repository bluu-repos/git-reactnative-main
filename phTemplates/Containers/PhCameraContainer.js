import { FontAwesome5 } from "@expo/vector-icons";
import * as Camera from "expo-camera";
import * as FileSystem from "expo-file-system";
import { ImageEditor } from "expo-image-editor";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";
import mime from "mime";
import React, { useImperativeHandle, useRef, useState } from "react";
import { useEffect } from "react";
import { Platform, Pressable, View } from "react-native";
import RBSheet from "react-native-raw-bottom-sheet";
import PermissionsService from "../../services/PermissionsService";
import { PhDivider } from "../components";
import { colors, measures } from "../PhStyles";
import { PhText } from "../typography";

const PhCameraContainer = React.forwardRef((props, ref) => {
  const allowGallery = props.allowGallery === undefined || props.allowGallery;
  const allowCamera = props.allowCamera === undefined || props.allowCamera;

  const screenPercentage = allowCamera && allowGallery ? 0.32 : 0.25;

  const [sheetHeight, setSheetHeight] = useState(
    measures.screenHeight * screenPercentage
  );
  const [imageEditor, setImageEditor] = useState(false);
  const [mediaType, setMediaType] = useState("image");
  const [editorVisible, setEditorVisible] = useState(false);
  const [imageUri, setImageUri] = useState(null);

  const bottomSheetRef = useRef();

  useImperativeHandle(ref, () => ({
    openSheet(mt = "image") {
      setMediaType(mt);
      if (!allowCamera || !allowGallery) {
        if (!allowGallery) {
          pickImage("camera");
        }
        if (!allowCamera) {
          pickImage("library");
        }
      } else {
        return bottomSheetRef.current.open();
      }
    },
  }));

  useEffect(() => {
    const height = imageEditor
      ? measures.screenHeight
      : measures.screenHeight * screenPercentage;
    setSheetHeight(height);
  }, [imageEditor]);

  async function pickImage(type) {
    const c = await Camera.requestCameraPermissionsAsync();
    const cr = await MediaLibrary.getPermissionsAsync();

    const defaultEditingOptions = {
      mediaTypes:
        mediaType == "video"
          ? ImagePicker.MediaTypeOptions.Videos
          : ImagePicker.MediaTypeOptions.Images,
      allowsEditing: Platform.OS == "android",
      aspect: props.aspect?.imagePicker || [1, 1],
      quality: 0.2,
    };

    if (c.status !== "granted" && cr.status !== "granted") {
      alert();
    } else {
      try {
        let result;
        if (type == "library") {
          result = await ImagePicker.launchImageLibraryAsync(
            defaultEditingOptions
          );
        } else {
          result = await ImagePicker.launchCameraAsync(defaultEditingOptions);
        }

        if (!result?.canceled) {
          const { assets } = result;
          if (assets && assets.length > 0) {
            if (mediaType != "video" && Platform.OS == "ios") {
              bottomSheetRef.current.open();
              setEditorVisible(true);
              setImageEditor(true);
              setImageUri(assets[0]?.uri);
            } else {
              onSelectedImage({ ...result, path: assets[0]?.uri });
            }
          }
        }
      } catch (error) {
        console.log("ERRO", error);
      }
    }
  }

  function alert() {
    const permissionsService = new PermissionsService();
    permissionsService.showSettingsAlert(
      permissionsService.ALERT_MEDIA,
      () => {
        bottomSheetRef.current.close();
        props.onCancelled && props.onCancelled();
      },
      () => {}
    );
  }

  async function onSelectedImage(image, type = mediaType) {
    try {
      const tp = mime.getType(image.path);

      var item = {
        uri: image.path,
        type: tp,
        name: `${type}.${tp.split("/")[1]}`,
      };

      // if (mediaType != 'video') {
      //     item = { ...item, ...await manipulateAsync(item.uri, [], { compress: 0.2 }) }
      // }

      const r = await FileSystem.getInfoAsync(item.uri);
      if (r.size) {
        item.size = r.size;
      }

      setImageEditor(false);
      bottomSheetRef.current.close();
      props.onImageInfoReturned(item);
    } catch (e) {
      console.log(e);
    }
  }

  const styles = {
    button: {
      paddingVertical: 16,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
    },
    cancelButton: {
      color: colors.primary,
    },
    border: {
      borderBottomColor: colors.divider,
      borderBottomWidth: 1,
    },
  };

  return (
    <RBSheet
      ref={bottomSheetRef}
      animationType={"fade"}
      height={sheetHeight}
      closeOnDragDown={false}
      customStyles={{
        wrapper: {
          paddingHorizontal: !imageEditor ? 12 : 0,
        },
        container: {
          marginBottom: measures.ySpace,
          backgroundColor: colors.transparent,
          height: sheetHeight,
        },
      }}
    >
      {imageEditor ? (
        <ImageEditor
          asView={true}
          visible={editorVisible}
          onCloseEditor={() => {
            setEditorVisible(false);
            setImageEditor(false);
            bottomSheetRef.current.close();
          }}
          imageUri={imageUri}
          fixedCropAspectRatio={props.aspect?.imageEditor || 1 / 1}
          lockAspectRatio
          minimumCropDimensions={{
            width: 100,
            height: 100,
          }}
          onEditingComplete={async (result) => {
            setEditorVisible(false);
            onSelectedImage({ ...result, path: result.uri });
          }}
          mode="full"
        />
      ) : (
        <>
          <View
            style={{
              height: 160,
              backgroundColor: colors.white,
              borderRadius: 20,
              marginBottom: 10,
            }}
          >
            <View style={{ paddingVertical: 16, alignItems: "center" }}>
              <PhText label>Selecione uma das opções abaixo</PhText>
            </View>
            <PhDivider />
            {allowCamera ? (
              <Pressable
                onPress={() => pickImage("camera")}
                style={{ ...styles.button, borderColor: "red" }}
              >
                <FontAwesome5
                  name={"camera"}
                  size={20}
                  solid
                  color={colors.primary}
                />
                <PhText
                  subtitle
                  style={{ color: colors.primary, paddingLeft: 5 }}
                >
                  {props.cameraTitle || mediaType == "video"
                    ? "Gravar vídeo"
                    : "Tirar foto"}
                </PhText>
              </Pressable>
            ) : null}
            {allowGallery && allowCamera ? <PhDivider /> : null}
            {allowGallery ? (
              <Pressable
                onPress={() => pickImage("library")}
                style={styles.button}
              >
                <FontAwesome5
                  name={"image"}
                  solid
                  size={20}
                  color={colors.primary}
                />
                <PhText
                  subtitle
                  style={{ color: colors.primary, paddingLeft: 5 }}
                >
                  {props.galeryTitle || "Selecionar da galeria"}
                </PhText>
              </Pressable>
            ) : null}
          </View>
          <Pressable
            onPress={() => {
              bottomSheetRef.current.close();
              props.onCancelled ? props.onCancelled() : null;
            }}
            style={{
              paddingVertical: 16,
              borderRadius: 20,
              backgroundColor: colors.white,
            }}
          >
            <PhText
              subtitle
              style={{ color: colors.danger, textAlign: "center" }}
            >
              {"Cancelar"}
            </PhText>
          </Pressable>
        </>
      )}
    </RBSheet>
  );
});

export default PhCameraContainer;
