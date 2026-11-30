import moment from "moment";
import { colors, measures } from "../phTemplates/PhStyles";
import Toast from "react-native-toast-message";

export class HelperService {
  fullName = (value) => {
    var ok = true;
    var pattern = new RegExp(
      "^(?=.*[a-zA-Z\u00C0-\u024F\u1E00-\u1EFF])([a-zA-Z\u00C0-\u024F\u1E00-\u1EFF]+)$"
    );
    try {
      const fullName = value.trim().split(" ");
      if (fullName.length < 2) {
        return false;
      }
      if (fullName[0].length < 2) return false;
      fullName.map((r) => {
        if (!pattern.test(r)) {
          ok = false;
        }
      });
      return ok;
    } catch (e) {
      return false;
    }
  };

  /**
   * showToast
   * @type -> tipo do toast ['success', 'danger', 'info', 'connection]
   * @text1 -> título
   * @text2 -> descrição
   * @visibilityTime -> tempo de tela
   */
  showToast = (config) => {
    Toast.show({
      type: config.type,
      text1: config.text1,
      text2: config.text2,
      onPress: config.onPress,
      visibilityTime: 5000,
    });
  };

  getNotificationIcon = (item) => {
    switch (item.category) {
      case "chat.new_message":
        return require("../assets/img/message_notification_icon.png");
      case "mission.expiring":
      case "mission.new_mission":
        return require("../assets/img/mission_notification_icon.png");
      case "appointment.upcoming":
        return require("../assets/img/attendance_notification_icon.png");
      case "default":
      default:
        return require("../assets/img/default_notification_icon.png");
    }
  };

  getPillarIcon = (type) => {
    switch (type) {
      case "behavior":
        return require("../assets/img/behavior_icon.png");
      case "vaccination":
        return require("../assets/img/vaccine_icon_2.png");
      case "health":
        return require("../assets/img/health_icon.png");
      case "nutrition":
        return require("../assets/img/nutrition_icon.png");
      case "hygiene":
        return require("../assets/img/hygiene_icon.png");
      case "app_team":
      case "medical_duty":
        return require("../assets/img/app_team_icon.png");
      default:
        break;
    }
  };

  getPillarImage = (type) => {
    switch (type) {
      case "behavior":
        return require("../assets/img/behavior_icon_large.png");
      case "vaccination":
        return require("../assets/img/vaccine_icon_large_2.png");
      case "health":
        return require("../assets/img/health_icon_large.png");
      case "nutrition":
        return require("../assets/img/nutrition_icon_large.png");
      case "hygiene":
        return require("../assets/img/hygiene_icon_large.png");
      default:
        break;
    }
  };

  getPillarColor = (type) => {
    switch (type) {
      case "behavior":
        return colors.primary;
      case "vaccination":
        return colors.vaccine;
      case "health":
        return colors.health;
      case "nutrition":
        return colors.nutrition;
      case "hygiene":
      case "hidratation":
        return colors.hygiene;
      default:
        break;
    }
  };

  getPillarGradient = (type, opacity = false) => {
    switch (type) {
      case "behavior":
        return {
          colors: opacity
            ? colors.primaryGradientWithOpacity
            : colors.primaryGradient,
          start: measures.primaryGradientStart,
          end: measures.primaryGradientEnd,
        };
      case "vaccination":
        return {
          colors: opacity
            ? colors.vaccineGradientWithOpacity
            : colors.vaccineGradient,
          start: measures.vaccineGradientStart,
          end: measures.vaccineGradientEnd,
        };
      case "health":
        return {
          colors: opacity
            ? colors.healthGradientWithOpacity
            : colors.healthGradient,
          start: measures.healthGradientStart,
          end: measures.healthGradientEnd,
        };
      case "nutrition":
        return {
          colors: opacity
            ? colors.nutritionGradientWithOpacity
            : colors.nutritionGradient,
          start: measures.nutritionGradientStart,
          end: measures.nutritionGradientEnd,
        };
      case "hygiene":
      case "hidratation":
        return {
          colors: opacity
            ? colors.hygieneGradientWithOpacity
            : colors.hygieneGradient,
          start: measures.hygieneGradientStart,
          end: measures.hygieneGradientEnd,
        };
      default:
        break;
    }
  };

  getPillarLabel = (type, capitalize = true) => {
    switch (type) {
      case "behavior":
        return capitalize ? "Comportamento" : "comportamento";
      case "vaccination":
        return capitalize ? "Vacinas" : "vacinas";
      case "health":
        return capitalize ? "Saúde" : "saúde";
      case "nutrition":
        return capitalize ? "Nutrição" : "nutrição";
      case "hygiene":
        return capitalize ? "Higiene" : "higiene";
      case "hidratation":
        return capitalize ? "Hidratação" : "hidratação";
      case "app_team":
        return capitalize ? "Nosso time" : "nosso time";
      case "medical_duty":
        return capitalize ? "Plantão" : "plantão";
      default:
        break;
    }
  };

  getCheckboxIcon = (status) => {
    switch (status) {
      case "canceled":
        return require("../assets/img/canceled_icon.png");
      case "done":
        return require("../assets/img/success_icon.png");
      case "pending_review":
      case "active":
      case "pending":
      default:
        return require("../assets/img/unchecked_icon.png");
    }
  };

  getVaccineDose = (item) => {
    switch (item?.dose) {
      case 1:
        return "Primeira dose";
      case 2:
        return "Segunda dose";
      case 3:
        return "Terceira dose";
      case 4:
        return "Quarta dose";
      case 5:
        return "Quinta dose";
    }
  };

  getVaccinePercentage = (item) => {
    switch (item?.status) {
      case "canceled":
        return 0;
      case "concluded":
        return 100;
      case "pending":
      default:
        // console.log('DUEDATE', item?.recommended_date)

        if (moment(item?.recommended_date).isBefore()) {
          return 100;
        }

        // Duration - quando não vem de padrão eu calculo usando de base o created_at
        let duration;
        if (item?.duration) {
          duration = item?.duration;
        } else {
          duration = moment(item?.recommended_date).diff(
            moment(item?.created_at),
            "seconds"
          );
        }
        // console.log('DURATION', duration)

        // Start - Quando ele iniciou a mission
        let start = moment(item?.recommended_date).subtract(
          duration,
          "seconds"
        );
        // console.log('START', start.format('YYYY-MM-DD HH:mm:ss'))

        // 100% - Diferença entre o due date e o start
        let diff = moment(item?.recommended_date).diff(start, "seconds");
        // console.log('DIFF', diff)

        // x - Diferença entra o due date até o momento atual
        let passed = moment().diff(start, "seconds");
        // console.log('PASSED', passed)

        // Regrinha de 3 experta
        let result = (passed * 100) / diff;
        // console.log('RESULT', result)
        // console.log('---------------')

        return result;
    }
  };

  getMissionPercentage = (item) => {
    switch (item?.status) {
      case "pending":
      case "canceled":
        return 0;
      case "done":
        return 100;
      case "pending_review":
      case "active":
      default:
        // console.log('DUEDATE', item?.due_date)

        if (moment(item?.due_date).isBefore()) {
          return 100;
        }

        // Duration - quando não vem de padrão eu calculo usando de base o created_at
        let duration;
        if (item?.duration) {
          duration = item?.duration;
        } else {
          duration = moment(item?.due_date).diff(
            moment(item?.created_at),
            "seconds"
          );
        }
        // console.log('DURATION', duration)

        // Start - Quando ele iniciou a mission
        let start = moment(item?.due_date).subtract(duration, "seconds");
        // console.log('START', start.format('YYYY-MM-DD HH:mm:ss'))

        // 100% - Diferença entre o due date e o start
        let diff = moment(item?.due_date).diff(start, "seconds");
        // console.log('DIFF', diff)

        // x - Diferença entra o due date até o momento atual
        let passed = moment().diff(start, "seconds");
        // console.log('PASSED', passed)

        // Regrinha de 3 experta
        let result = Math.ceil((passed * 100) / diff);
        // console.log('RESULT', Math.ceil(result))
        // console.log('---------------')

        return result;
    }
  };

  getVaccineProgressBarColor = (item) => {
    switch (item?.status) {
      case "concluded":
        return colors.success;
      case "canceled":
      case "pending":
      default:
        if (moment(item?.recommended_date).isBefore()) {
          return colors.danger;
        }
        return null;
    }
  };

  getMissionProgressBarColor = (item) => {
    switch (item?.status) {
      case "done":
        return colors.success;
      case "pending_review":
        return colors.dark50;
      case "active":
      case "canceled":
      case "pending":
      default:
        if (moment(item?.due_date).isBefore()) {
          return colors.danger;
        }
        return null;
    }
  };

  getVaccineStatusLabel = (item, type = 1) => {
    let isLate = moment(item?.recommended_date).isBefore();
    switch (item?.status) {
      case "pending":
        let rt = this.getRemainingTime(item?.recommended_date);
        switch (type) {
          case 1:
            return isLate ? `Venceu em ${rt}` : `Faltam ${rt}`;
          case 2:
            return isLate ? `Atrasada` : `Em ${rt}`;
          case 3:
            return isLate ? `Atrasada` : `Em andamento`;
        }
      case "canceled":
        return "Removida";
      case "concluded":
        return `Aplicada ${moment(item.application_date).format("DD/MM/YY")}`;
    }
  };

  getDuration = (item) => {
    let duration;
    if (item?.duration) {
      duration = item?.duration;
    } else {
      duration = moment(item?.due_date).diff(
        moment(item?.created_at),
        "seconds"
      );
    }

    if (duration > 86400) {
      return `${Math.ceil(duration / 86400)} dia(s)`;
    } else if (duration > 3600) {
      return `${Math.ceil(duration / 3600)} hora(s)`;
    }
  };

  getMissionStatusLabel = (item, type = 1) => {
    let isLate = moment(item?.due_date).isBefore();
    switch (item?.status) {
      case "pending":
        return "Não iniciada";
      case "canceled":
        return "Cancelada";
      case "done":
        return "Finalizada";
      case "pending_review":
        return "Em análise pelo especialista";
      case "active":
        let rt = this.getRemainingTime(item?.due_date);
        switch (type) {
          case 1:
            return isLate ? `Venceu em ${rt}` : `Vence em ${rt}`;
          case 2:
            return isLate ? `Atrasada` : `Em ${rt}`;
          case 3:
            return isLate ? `Atrasada` : `Em andamento`;
        }
    }
  };

  getMissionStatusColor = (item) => {
    let isLate = moment(item?.due_date).isBefore();
    switch (item?.status) {
      case "done":
        return colors.success;
      case "pending_review":
        return colors.dark50;
      case "active":
      case "pending":
        return isLate ? colors.danger : colors.primary;
      case "canceled":
        return colors.danger;
    }
  };

  getFurLabel = (fur) => {
    switch (fur) {
      case "short":
        return "Curto";
      case "medium":
        return "Médio";
      case "long":
        return "Longo";
    }
  };

  getSizeLabel = (size) => {
    switch (size) {
      case "small":
        return "Pequeno";
      case "medium":
        return "Médio";
      case "large":
        return "Grande";
    }
  };

  getRemainingTime = (date, invert = false) => {
    const now = moment();
    const diff = Math.abs(now.diff(date));
    let remainingMinutes = parseInt(diff / 1000 / 60);
    let remainingHours = parseInt(remainingMinutes / 60);
    let remainingDays = parseInt(remainingHours / 24);
    let remainingWeeks = parseInt(remainingDays / 7);
    let remainingMonths = parseInt(remainingWeeks / 4);

    let textRemaining = "";

    if (invert) {
      if (remainingMinutes <= 1) {
        textRemaining = "poucos segundos";
      } else {
        textRemaining = `há ${remainingMinutes} minutos`;
      }
      if (remainingHours >= 1) {
        textRemaining = `há ${remainingHours} horas`;
      }
      if (remainingDays >= 1) {
        textRemaining = `há ${remainingDays} dia(s)`;
      }
      if (remainingWeeks >= 1) {
        textRemaining = `há ${remainingWeeks} semana(s)`;
      }
      if (remainingMonths == 1) {
        textRemaining = `há ${remainingMonths} mês`;
      }
      if (remainingMonths > 1) {
        textRemaining = `há ${remainingMonths} meses`;
      }
    } else {
      if (remainingMinutes <= 1) {
        textRemaining = "poucos segundos";
      } else {
        textRemaining = `${remainingMinutes} minutos`;
      }
      if (remainingHours >= 1) {
        textRemaining = `${remainingHours} horas`;
      }
      if (remainingDays >= 1) {
        textRemaining = `${remainingDays} dia(s)`;
      }
      if (remainingWeeks >= 1) {
        textRemaining = `${remainingWeeks} semana(s)`;
      }
      if (remainingMonths == 1) {
        textRemaining = `${remainingMonths} mês`;
      }
      if (remainingMonths > 1) {
        textRemaining = `${remainingMonths} meses`;
      }
    }
    return textRemaining;
  };

  getChatMessageTime = (date) => {
    const now = moment();
    const diff = Math.abs(now.diff(date));
    let remainingMinutes = parseInt(diff / 1000 / 60);
    let remainingHours = parseInt(remainingMinutes / 60);
    let remainingDays = parseInt(remainingHours / 24);

    let textRemaining = "";

    if (remainingMinutes <= 1) {
      textRemaining = "Agora";
    } else {
      textRemaining = moment(date).format("HH:mm");
    }
    if (remainingDays >= 1) {
      textRemaining = moment(date).format("DD/MM/YYYY");
    }

    return textRemaining;
  };

  getAppointmentStatusLabel = (status) => {
    switch (status) {
      case "scheduled":
        return "Agendada";
      case "concluded":
        return "Realizada";
      case "canceled":
        return "Cancelada";
      case "pending_reschedule":
        return "Reagendar";
      case "canceled_reschedule":
        return;
    }
  };

  getAppointmentStatusColor = (status) => {
    switch (status) {
      case "scheduled":
        return colors.success;
      case "concluded":
        return colors.dark50;
      case "canceled":
        return colors.danger;
      case "pending_reschedule":
        return colors.warning;
      case "canceled_reschedule":
        return;
    }
  };

  getContentDate = (date, uppercase = false) => {
    let yesterday = moment().subtract(1, "day").format("DD/MM/YYYY");
    let today = moment().format("DD/MM/YYYY");
    let postDate = moment(date).format("DD/MM/YYYY");

    if (today == postDate) {
      postDate = uppercase ? "Hoje" : "hoje";
    }

    if (yesterday == postDate) {
      postDate = uppercase ? "Ontem" : "ontem";
    }

    return postDate;
  };

  getPetAge = (birthday) => {
    let yearsDiff = moment().diff(birthday, "years");
    let monthsDiff = moment().diff(birthday, "months");
    let daysDiff = moment().diff(birthday, "days");

    if (yearsDiff == 1) {
      return `${yearsDiff} ano de idade`;
    }
    if (yearsDiff >= 1) {
      return `${yearsDiff} anos de idade`;
    }
    if (monthsDiff == 1) {
      return `${monthsDiff} mês de idade`;
    }
    if (monthsDiff >= 1) {
      return `${monthsDiff} meses de idade`;
    }
    if (daysDiff == 1) {
      return `${daysDiff} dia de idade`;
    }
    if (daysDiff >= 1) {
      return `${daysDiff} dias de idade`;
    }
  };

  numberToCurrency = (amount) => {
    return `R$${Number(amount)
      .toFixed(2)
      .replace(/\d(?=(\d{3})+\.)/g, "$&,")
      .replace(/,/g, "*")
      .replace(/\./g, ",")
      .replace(/\*/g, ".")}`;
  };

  validateBirthdate(value, minAgeLimit = 18, maxAgeLimit = 100) {
    if (!value) return false;
    // const date = moment(value, 'DD[/]MM[/]YYYY', true)
    const date = moment(value);
    const now = moment();
    const validFormat = date.isValid();

    if (date.isAfter(now)) return false;

    if (!validFormat) return false;

    if (minAgeLimit) {
      const diff = now.diff(date, "years");
      console.log(diff);
      return diff >= minAgeLimit && diff <= maxAgeLimit;
    } else {
      return true;
    }
  }

  formatDate = (value) => {
    let split = value.split("/");
    return `${split[2]}-${split[1]}-${split[0]}`;
  };
}
